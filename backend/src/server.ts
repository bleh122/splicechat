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

//Helpers to summarise tool outputs before sending to LLM
function summariseSpliceAI(r?: SpliceAIResult | null) {
  if (!r) return null;
  return {
    hg: r.hg,
    variant: r.variant,
    distance: r.distance,
    mask: r.mask,
    chrom: r.chrom,
    pos: r.pos,
    ref: r.ref,
    alt: r.alt,
    topScores: (r.scores ?? []).slice(0, 3).map(s => ({
      t_id: s.t_id,
      t_strand: s.t_strand,
      DS_AG: s.DS_AG,
      DS_AL: s.DS_AL,
      DS_DG: s.DS_DG,
      DS_DL: s.DS_DL,
      DP_AG: s.DP_AG,
      DP_AL: s.DP_AL,
      DP_DG: s.DP_DG,
      DP_DL: s.DP_DL
    })),
    nonZeroCount: (r.allNonZeroScores ?? []).length
  };
}

function summarisePangolin(r?: PangolinResult | null) {
  if (!r) return null;
  return {
    hg: r.hg,
    variant: r.variant,
    distance: r.distance,
    mask: r.mask,
    chrom: r.chrom,
    pos: r.pos,
    ref: r.ref,
    alt: r.alt,
    topScores: (r.scores ?? []).slice(0, 3).map(s => ({
      t_id: s.t_id,
      t_strand: s.t_strand,
      DS_SG: s.DS_SG,
      DS_SL: s.DS_SL,
      DP_SG: s.DP_SG,
      DP_SL: s.DP_SL
    })),
    nonZeroCount: (r.allNonZeroScores ?? []).length
  };
}

// build OpenAI chat messages from history + compact tool context
function buildLLMMessages(
  contents: RequestContents[],
  spliceai_result?: SpliceAIResult,
  pangolin_result?: PangolinResult
): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {

  // convert your chat history array into a simple [message, response] list
  const history = contents.map(c => ({
    message: c.message,
    response: c.response ?? undefined
  }));

  // define the system role to set the model's behaviour
  const systemPrompt =
    'You are a genomics assistant. Summarize SpliceAI and Pangolin predictions clearly and briefly. ' +
    'Highlight agreement or disagreement, and note uncertainty. Use only the provided data; do not speculate. ' +
    'Place focus on DS scores to resultantly provide a judgement on the likelihood of the input variant' +
    'to be disease-causing. Produce your output in the following general structure of a result section, then a details section, where "result" is a short summary of the judgement with justification for why, and ' +
    '"details" contains more text, providing lists of the significant results from SpliceAI and Pangolin (such as DS scores), and ' +
    'the steps that were followed to create our final judgement.' +
    'Have the strings in these fields be well structured, broken into sections if needed by newlines.';

  // summarise both model outputs to avoid overloading the prompt
  const context = {
    spliceai: summariseSpliceAI(spliceai_result),
    pangolin: summarisePangolin(pangolin_result)
  };

  // start building OpenAI-style message array
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt }
  ];

  // add previous conversation turns (except the latest one)
  for (const turn of history.slice(0, -1)) {
    messages.push({ role: 'user', content: turn.message });
    if (turn.response) {
      messages.push({ role: 'assistant', content: String(turn.response) });
    }
  }

  // append the latest user message + structured results context
  const latest = history[history.length - 1];
  messages.push({
    role: 'user',
    content: `${latest.message}\n\n[structured_context]\n${JSON.stringify(context).slice(-8000, -1)}`
  });

  return messages;
}

// this is used to build the query that is sent to openai to find out if the user wants to send a
// splice variant query or is asking a natural language query
function buildLLMMessagesVariantQuery(
  contents: RequestContents[]
): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {

  // convert your chat history array into a simple [message, response] list
  const history = contents.map(c => ({
    message: c.message,
    response: c.response ?? undefined
  }));

  // define the system role to set the model's behaviour
  const systemPrompt =
    'You are a genomics assistant with the purpose of helping either to turn our natural ' +
    'language query into a splice variant based on history, or to return our original natural ' +
    'language query. Currently, we are providing a chat with a history, and your ' +
    'goal is to determine whether the user is requesting a splice variant, in which case you ' +
    'respond with the variant that the user wishes to test as a short message of the format ' +
    '"chr<int=chromosome>:<int=position>:<str(all caps)=reference allele>:<str(all caps)=alternate allele>" ' +
    'without the quotation marks (it is possible that you may have ' +
    'to interpret the users previous messages to gather the context required to determine what ' +
    'variant they wish to test), or a natural language query, in which case you respond with a repetition of the originally supplied message unchanged.';

  // summarise both model outputs to avoid overloading the prompt


  // start building OpenAI-style message array
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt }
  ];

  // add previous conversation turns (except the latest one)
  for (const turn of history.slice(0, -1)) {
    messages.push({ role: 'user', content: turn.message });
    if (turn.response) {
      messages.push({ role: 'assistant', content: String(turn.response) });
    }
  }

  // append the latest user message + structured results context
  const latest = history[history.length - 1];
  messages.push({
    role: 'user',
    content: `${latest.message}}`
  });
  

  return messages;
}

// REST routes here
app.post('/query', async (req: Request, res: Response) => {
  const contents: RequestContents[] = req.body;
  const i = contents.length - 1;

  // initial query to openai to ask it whether the user is asking to test a new variant or not
  if (!contents[i].variant) {
    // start building OpenAI-style message array
    const llmMessages = buildLLMMessagesVariantQuery(contents);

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

    if (isValidVariant(llmText.trim())) {
      contents[i].variant = {
        hg: 38,
        variant: llmText.trim()
      };
    }
  }

  // obtain spliceAI and pangolin results
  let pangolin_result: PangolinResult | undefined = undefined;
  if (contents[i].variant) {
    await callPangolin(contents[i].variant as CallOptions).then((out) => {
      pangolin_result = out;
    });
  } else {
    // assume no variant supplied, there are prev results (frontend needs to handle if there are neither)
    pangolin_result = contents[i-1].prev_results?.pangolin;
  }
  let spliceai_result: SpliceAIResult | undefined = undefined;
  if (contents[i].variant) {
    await callSpliceAi(contents[i].variant as CallOptions).then((out) => {
      spliceai_result = out;
    });
  } else {
    // assume no variant supplied, there are prev results (frontend needs to handle if there are neither)
    spliceai_result = contents[i-1].prev_results?.splice_ai;
  }

  // build LLM messages via helper (uses history + compact tool summaries)
  const llmMessages = buildLLMMessages(contents, spliceai_result, pangolin_result);

  // call OpenAI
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