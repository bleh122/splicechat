/**
 * Express server for genomic variant analysis API.
 * Handles variant queries, calls SpliceAI/Pangolin APIs, and provides AI-powered analysis.
 */

import { PangolinResult } from '../apis/pangolin.js';
import { SpliceAIResult } from '../apis/spliceai.js';
import express, { Request, Response, json } from 'express';
import { CallOptions } from '../apis/common.js';
import OpenAI from 'openai';
import { MMSpliceResult } from '../apis/mmsplice.js';
import cors from 'cors';
import dotenv from 'dotenv';
import { isValidVariant } from './queryValidator.js';
import morgan from 'morgan';
import process from 'process';
import { buildLLMMessages, obtainAPIResults, preprocessNaturalLanguageQuery } from './helperFunctions.js';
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
    const apiResults = await obtainAPIResults([pangolin_result, spliceai_result, mmsplice_result], contents[i]);
    pangolin_result = apiResults[0] as PangolinResult;
    spliceai_result = apiResults[1] as SpliceAIResult;
    mmsplice_result = apiResults[2] as MMSpliceResult[];

    // build LLM messages via helper (uses history + compact tool summaries)
    llmMessages = buildLLMMessages(contents, analysisSystemPrompt, spliceai_result, pangolin_result, mmsplice_result);
  } else {
    // obtain previous API results if they exist.
    pangolin_result = contents[i - 1].prev_results?.pangolin;
    spliceai_result = contents[i - 1].prev_results?.splice_ai;
    mmsplice_result = contents[i - 1].prev_results?.mmsplice;



    // obtain any missing results
    const apiResults = await obtainAPIResults([pangolin_result, spliceai_result, mmsplice_result], contents.filter((c) => c.variant !== undefined)[-1]);
    pangolin_result = apiResults[0] as PangolinResult;
    spliceai_result = apiResults[1] as SpliceAIResult;
    mmsplice_result = apiResults[2] as MMSpliceResult[];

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