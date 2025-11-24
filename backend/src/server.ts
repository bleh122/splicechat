/**
 * Express server for genomic variant analysis API.
 * Handles variant queries, calls SpliceAI/Pangolin APIs, and provides AI-powered analysis.
 */

import { PangolinResult, callPangolin } from '../apis/pangolin.js';
import { SpliceAIResult, callSpliceAi } from '../apis/spliceai.js';
import express, { Request, Response, json } from 'express';
import { CallOptions } from '../apis/common.js';
import OpenAI from 'openai';
import { callMMSplice, MMSpliceResult } from '../apis/mmsplice.js';
import cors from 'cors';
import dotenv from 'dotenv';
import { isValidVariant } from './queryValidator.js';
import morgan from 'morgan';
import process from 'process';
import { buildLLMMessages, preprocessNaturalLanguageQuery } from './helperFunctions.js';
import { analysisSystemPrompt, naturalLangSystemPrompt } from '../prompts/systemPrompts.js';

const PORT = 8080;
const HOSTNAME = process.env['HOSTNAME'] ?? 'localhost';

const app = express();
app.use(json());
app.use(cors());
app.use(morgan('dev'));

/**
 * Combined results from neural network prediction APIs.
 *
 * @property {SpliceAIResult} splice_ai - SpliceAI prediction results
 * @property {PangolinResult} pangolin - Pangolin prediction results
 */
interface NeuralNetworkResults {
  splice_ai: SpliceAIResult,
  pangolin: PangolinResult,
  mmsplice: MMSpliceResult[]
}

/**
 * Chat message with variant query and analysis results.
 *
 * @property {string} message - User message or variant query
 * @property {CallOptions | undefined} variant - Parsed variant parameters if present
 * @property {string | undefined} response - AI-generated response text
 * @property {NeuralNetworkResults | undefined} prev_results - Previous API prediction results
 */
interface RequestContents {
  message: string,
  variant: undefined | CallOptions,
  response: undefined | string,
  prev_results: undefined | NeuralNetworkResults
  use_mmsplice: boolean;
}

/**
 * OpenAI client for variant analysis and natural language processing.
 * API key loaded from OPENAI_API_KEY environment variable.
 */
dotenv.config();
const client = new OpenAI({
  apiKey: process.env['OPENAI_API_KEY']
});

/**
 * POST /query - Main endpoint for variant analysis and natural language queries.
 *
 * Processes chat history to either:
 * 1. Extract and analyze a new variant using SpliceAI/Pangolin
 * 2. Answer natural language questions about previous results
 *
 * Request body: Array of RequestContents (chat history)
 * Response: SpliceAI results, Pangolin results, and AI-generated analysis
 */
app.post('/query', async (req: Request, res: Response) => {
  console.log(req.body);
  const contents: RequestContents[] = req.body;
  const i = contents.length - 1;

  // initial query to openai to ask it whether the user is asking to test a new variant or not
  if (!contents[i].variant) {
    const llmText = await preprocessNaturalLanguageQuery(contents, client);

    if (isValidVariant(llmText.trim())) {
      contents[i].variant = {
        hg: 38,
        variant: llmText.trim()
      };
    }
  }

  // obtain spliceAI and pangolin results
  let pangolin_result: PangolinResult | undefined = undefined;
  let spliceai_result: SpliceAIResult | undefined = undefined;
  let mmsplice_result: MMSpliceResult[] | undefined = undefined;
  let llmMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
  if (contents[i].variant) {
    const pangolinPromise = callPangolin(contents[i].variant as CallOptions);
    const spliceAiPromise = callSpliceAi(contents[i].variant as CallOptions);
    let mmSplicePromise: Promise<MMSpliceResult[]>;
    if (contents[i].use_mmsplice) {
      mmSplicePromise = callMMSplice(contents[i].variant as CallOptions);
    } else {
      mmSplicePromise = Promise.reject();
    }

    const promises = [pangolinPromise, spliceAiPromise, mmSplicePromise];
    await Promise.allSettled(promises).then((results) => {
      if (results[0].status === 'fulfilled') {
        pangolin_result = results[0].value as PangolinResult;
      }
      if (results[1].status === 'fulfilled') {
        spliceai_result = results[1].value as SpliceAIResult;
      }
      if(results[2].status === 'fulfilled') {
        mmsplice_result = results[2].value as MMSpliceResult[];
      }
    });

    // build LLM messages via helper (uses history + compact tool summaries)
    llmMessages = buildLLMMessages(contents, analysisSystemPrompt, spliceai_result, pangolin_result, mmsplice_result);
  } else {
    // assume no variant supplied, there are prev results (frontend needs to handle if there are neither)
    pangolin_result = contents[i - 1].prev_results?.pangolin;
    spliceai_result = contents[i - 1].prev_results?.splice_ai;
    mmsplice_result = contents[i - 1].prev_results?.mmsplice;

    // if mmsplice was toggled on and there is no data, call mmsplice service on most recent variant
    if (!mmsplice_result && contents[i].use_mmsplice) {
      for (let x = contents.length - 2; x >= 0; x--) {
        if (contents[x].variant) {
          await callMMSplice(contents[x].variant as CallOptions).then((out) => {
            mmsplice_result = out;
          }).catch(() => {
            mmsplice_result = undefined;
          });
          break;
        }
      }
    }

    // we provide an alternate system prompt to more accurately respond to the user query
    llmMessages = buildLLMMessages(contents, naturalLangSystemPrompt, spliceai_result, pangolin_result, mmsplice_result);
  }

  let llmText = '';
  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      messages: llmMessages
    });
    llmText = completion.choices?.[0]?.message?.content ?? '';
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error('OpenAI error:', err.message);
    } else {
      console.error('OpenAI error:', err);
    }
    llmText = 'Sorry — the model could not generate a response.';
  }

  // send back the pangolin, spliceAI and LLM response
  return res.json({
    response: {
      pangolin_result,
      spliceai_result,
      mmsplice_result,
      llm: { text: llmText }
    }
  });
});

app.use((req: Request, res: Response) => {
  const error = `
    404 NOT FOUND
  `;
  res.status(404).json({ error });
});

// start server
const server = app.listen(PORT, HOSTNAME, () => {
  console.log(`⚡️ Server started on port ${PORT} at ${HOSTNAME}`);
});

// stop server
process.on('SIGINT', () => {
  server.close(() => console.log('Shutting down server gracefully.'));
});

export {RequestContents, NeuralNetworkResults};