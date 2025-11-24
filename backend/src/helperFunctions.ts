import OpenAI from 'openai';
import { RequestContents } from './server.js';
import { PangolinResult } from '../apis/pangolin.js';
import { SpliceAIResult } from '../apis/spliceai.js';
import { variantExtractionPrompt } from '../prompts/systemPrompts.js';
import { callMMSplice, MMSpliceResult } from '../apis/mmsplice.js';
import { callPangolin } from '../apis/pangolin.js';
import { callSpliceAi } from '../apis/spliceai.js';
import { CallOptions } from '../apis/common.js';

/**
 * Processes user queries to extract variant specifications or confirm natural language questions.
 *
 * @param {RequestContents[]} contents - Chat history with messages and responses
 * @param {OpenAI} client - OpenAI client instance
 * @returns {Promise<string>} Extracted variant (chr:pos:ref:alt) or original message
 */
async function preprocessNaturalLanguageQuery(
  contents: RequestContents[],
  client: OpenAI
): Promise<string> {
  // convert your chat history array into a simple [message, response] list
  const history = contents.map(c => ({
    message: c.message,
    response: c.response ?? undefined
  }));

  // start building OpenAI-style message array
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: variantExtractionPrompt }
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

async function obtainAPIResults(currentResults: Array<PangolinResult | SpliceAIResult | MMSpliceResult[] | undefined>, messageContent: RequestContents) {
  let pangolinPromise: Promise<PangolinResult>;
  let spliceAiPromise: Promise<SpliceAIResult>;
  let mmSplicePromise: Promise<MMSpliceResult[]>;
  if (currentResults[0] === undefined) {
    console.log('calling pangolin');
    pangolinPromise = callPangolin(messageContent.variant as CallOptions);
  } else {
    pangolinPromise = Promise.reject();
  }
  if (currentResults[1] === undefined) {
    console.log('calling spliceai');
    spliceAiPromise = callSpliceAi(messageContent.variant as CallOptions);
  } else {
    spliceAiPromise = Promise.reject();
  }
  if (currentResults[2] === undefined && messageContent.use_mmsplice) {
    console.log('calling mmsplice');
    mmSplicePromise = callMMSplice(messageContent.variant as CallOptions);
  } else {
    mmSplicePromise = Promise.reject();
  }

  const promises = [pangolinPromise, spliceAiPromise, mmSplicePromise];
  await Promise.allSettled(promises).then((results) => {
    if (results[0].status === 'fulfilled') {
      currentResults[0] = results[0].value as PangolinResult;
    }
    if (results[1].status === 'fulfilled') {
      currentResults[1] = results[1].value as SpliceAIResult;
    }
    if(results[2].status === 'fulfilled') {
      currentResults[2] = results[2].value as MMSpliceResult[];
    }
  });

  return currentResults;
}

/**
 * Summarizes SpliceAI results to top 3 scores to reduce LLM token usage.
 *
 * @param {SpliceAIResult | null | undefined} r - SpliceAI result to summarize
 * @returns {object | null} Condensed result with top 3 transcript scores or null
 */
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

/**
 * Summarizes Pangolin results to top 3 scores to reduce LLM token usage.
 *
 * @param {PangolinResult | null | undefined} r - Pangolin result to summarize
 * @returns {object | null} Condensed result with top 3 transcript scores or null
 */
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

/**
 * Builds OpenAI message array from chat history and API results.
 *
 * @param {RequestContents[]} contents - Chat history with messages and responses
 * @param {string} systemPrompt - System prompt for LLM behavior
 * @param {SpliceAIResult} [spliceai_result] - Optional SpliceAI predictions
 * @param {PangolinResult} [pangolin_result] - Optional Pangolin predictions
 * @param {MMSpliceResult[]} [mmsplice_result] - Optional MMSplice predictions by exon
 * @returns {OpenAI.Chat.Completions.ChatCompletionMessageParam[]} Formatted messages for OpenAI
 */
function buildLLMMessages(
  contents: RequestContents[],
  systemPrompt: string,
  spliceai_result?: SpliceAIResult,
  pangolin_result?: PangolinResult,
  mmsplice_result?: MMSpliceResult[]
): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {

  // convert your chat history array into a simple [message, response] list
  const history = contents.map(c => ({
    message: c.message,
    response: c.response ?? undefined
  }));

  // summarise both model outputs to avoid overloading the prompt
  const context = {
    spliceai: summariseSpliceAI(spliceai_result),
    pangolin: summarisePangolin(pangolin_result),
    mmsplice: mmsplice_result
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
  buildLLMMessages,
  obtainAPIResults
};