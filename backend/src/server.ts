import { PangolinResult, callPangolin } from '../apis/pangolin.js';
import { SpliceAIResult, callSpliceAi } from '../apis/spliceai.js';
import express, { Request, Response, json } from 'express';
import { CallOptions } from '../apis/common.js';
import OpenAI from 'openai';
import { callMMSplice } from '../apis/mmsplice.js';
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

interface NeuralNetworkResults {
  splice_ai: SpliceAIResult,
  pangolin: PangolinResult
}

interface RequestContents {
  message: string,
  variant: undefined | CallOptions,
  response: undefined | string,
  prev_results: undefined | NeuralNetworkResults
}

// create openai client
dotenv.config();
const client = new OpenAI({
  apiKey: process.env['OPENAI_API_KEY']
});

// REST routes here
app.post('/query', async (req: Request, res: Response) => {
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
  let llmMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
  if (contents[i].variant) {
    // call pangolin and spliceai to obtain results
    await callPangolin(contents[i].variant as CallOptions).then((out) => {
      pangolin_result = out;
    });
    await callSpliceAi(contents[i].variant as CallOptions).then((out) => {
      spliceai_result = out;
    });

    // build LLM messages via helper (uses history + compact tool summaries)
    llmMessages = buildLLMMessages(contents, analysisSystemPrompt, spliceai_result, pangolin_result);
  } else {
    // assume no variant supplied, there are prev results (frontend needs to handle if there are neither)
    pangolin_result = contents[i-1].prev_results?.pangolin;
    spliceai_result = contents[i-1].prev_results?.splice_ai;
    // we provide an alternate system prompt to more accurately respond to the user query
    llmMessages = buildLLMMessages(contents, naturalLangSystemPrompt, spliceai_result, pangolin_result);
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
      llm: { text: llmText }
    }
  });
});

app.get('/mmsplice', async (req: Request, res: Response) => {
  // currently gets a generic mmsplice result from the mmsplice service.
  // will be changed to consider user input in sprint 3.

  let mmsplice_result;
  await callMMSplice({
    hg: 38,
    variant: 'chr8-140300616-T-G'
  }).then((out) => {
    mmsplice_result = out;
  });

  return res.json({
    response: {
      mmsplice_result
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