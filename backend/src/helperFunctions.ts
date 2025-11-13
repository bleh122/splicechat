import OpenAI from 'openai';
import { RequestContents } from './server';
import { PangolinResult } from '../apis/pangolin.js';
import { SpliceAIResult } from '../apis/spliceai.js';

// Input: Takes in the user's natural language query, and sends it to openai for processing.
// Output: Returns a 
// this is used to build the query that is sent to openai to find out if the user wants to send a
// splice variant query or is asking a natural language query
async function preprocessNaturalLanguageQuery(
  contents: RequestContents[],
  client: OpenAI
): Promise<string> {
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



  let llmText = '';
  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      messages: messages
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


  return llmText;
}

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
// Input: Message history in the form of contents, provided system prompt, previous results from apis
// Output: An array of OpenAI chat completions, to be used for sending a query to OpenAI
function buildLLMMessages(
  contents: RequestContents[],
  systemPrompt: string,
  spliceai_result?: SpliceAIResult,
  pangolin_result?: PangolinResult
): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {

  // convert your chat history array into a simple [message, response] list
  const history = contents.map(c => ({
    message: c.message,
    response: c.response ?? undefined
  }));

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



export {
  preprocessNaturalLanguageQuery,
  buildLLMMessages
};