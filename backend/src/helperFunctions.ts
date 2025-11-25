/**
 * Helper functions for processing user queries, calling prediction APIs,
 * and building LLM messages for genomic variant analysis.
 */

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
 * Uses GPT to determine if the user's message contains a new variant to analyze or if it's a
 * follow-up question about previous results. Returns the extracted variant in chr:pos:ref:alt format
 * or the original message if it's a natural language query.
 *
 * @param {RequestContents[]} contents - Chat history with messages and responses
 * @param {OpenAI} client - OpenAI client instance
 * @returns {Promise<string>} Extracted variant (chr:pos:ref:alt) or original message
 */
export const preprocessNaturalLanguageQuery = async function (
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

  // append the latest user message
  const latest = history[history.length - 1];
  messages.push({
    role: 'user',
    content: latest.message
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
};

/**
 * Condensed SpliceAI transcript score containing only essential delta and position values.
 */
export interface SummarisedSpliceAIScore {
  t_id: string;
  t_strand: string;
  DS_AG: string;
  DS_AL: string;
  DS_DG: string;
  DS_DL: string;
  DP_AG: number;
  DP_AL: number;
  DP_DG: number;
  DP_DL: number;
}

/**
 * Summarised SpliceAI result with top 3 transcript scores for LLM context efficiency.
 */
export interface SummarisedSpliceAI {
  hg: string;
  variant: string;
  distance: number;
  mask: number;
  chrom?: string;
  pos?: number;
  ref?: string;
  alt?: string;
  topScores: SummarisedSpliceAIScore[];
  nonZeroCount: number;
}

/**
 * Condensed Pangolin transcript score containing only essential delta and position values.
 */
export interface SummarisedPangolinScore {
  t_id: string;
  t_strand: string;
  DS_SG: string;
  DS_SL: string;
  DP_SG: number;
  DP_SL: number;
}

/**
 * Summarised Pangolin result with top 3 transcript scores for LLM context efficiency.
 */
export interface SummarisedPangolin {
  hg: string;
  variant: string;
  distance: number;
  mask: string;
  chrom?: string;
  pos?: number;
  ref?: string;
  alt?: string;
  topScores: SummarisedPangolinScore[];
  nonZeroCount: number;
}

/**
 * API function dependencies for obtainAPIResults.
 * Allows dependency injection for testing by providing mock implementations.
 * Each function represents a variant analysis API call.
 */
export interface APIFunctions {
  callPangolin: (variant: CallOptions) => Promise<PangolinResult>;
  callSpliceAi: (variant: CallOptions) => Promise<SpliceAIResult>;
  callMMSplice: (variant: CallOptions) => Promise<MMSpliceResult[]>;
}

/**
 * Default API functions for production use.
 */
const defaultAPIFunctions: APIFunctions = {
  callPangolin,
  callSpliceAi,
  callMMSplice
};

/**
 * Calls prediction APIs (Pangolin, SpliceAI, MMSplice) for variants that haven't been analyzed yet.
 *
 * Uses Promise.allSettled to handle partial failures gracefully. Only calls APIs for undefined
 * results to avoid redundant API calls. If an API call fails, its result remains undefined in
 * the returned array.
 *
 * @param {Array<PangolinResult | SpliceAIResult | MMSpliceResult[] | undefined>} currentResults - Array of existing results [pangolin, spliceai, mmsplice]
 * @param {RequestContents} messageContent - Request containing variant and configuration
 * @param {APIFunctions} [apiFunctions=defaultAPIFunctions] - Optional API function implementations (for testing)
 * @returns {Promise<Array<PangolinResult | SpliceAIResult | MMSpliceResult[] | undefined>>} Updated results array with successful API responses
 */
export const obtainAPIResults = async function (
  currentResults: Array<PangolinResult | SpliceAIResult | MMSpliceResult[] | undefined>,
  messageContent: RequestContents,
  apiFunctions: APIFunctions = defaultAPIFunctions
): Promise<Array<PangolinResult | SpliceAIResult | MMSpliceResult[] | undefined>> {
  const promises: Array<Promise<PangolinResult | SpliceAIResult | MMSpliceResult[]>> = [];
  const promiseIndices: number[] = [];

  // Queue Pangolin call if not yet fetched
  if (currentResults[0] === undefined) {
    promises.push(apiFunctions.callPangolin(messageContent.variant as CallOptions));
    promiseIndices.push(0);
  }

  // Queue SpliceAI call if not yet fetched
  if (currentResults[1] === undefined) {
    promises.push(apiFunctions.callSpliceAi(messageContent.variant as CallOptions));
    promiseIndices.push(1);
  }

  // Queue MMSplice call if not yet fetched and user enabled it
  if (currentResults[2] === undefined && messageContent.use_mmsplice) {
    promises.push(apiFunctions.callMMSplice(messageContent.variant as CallOptions));
    promiseIndices.push(2);
  }

  // Execute all API calls in parallel
  const results = await Promise.allSettled(promises);
  results.forEach((result, idx) => {
    if (result.status === 'fulfilled') {
      currentResults[promiseIndices[idx]] = result.value;
    }
  });

  return currentResults;
};

/**
 * Summarizes SpliceAI results to top 3 transcript scores to reduce LLM token usage.
 *
 * Extracts the most critical information from SpliceAI predictions to keep prompts concise
 * while maintaining analytical value. Returns null for undefined or null inputs.
 *
 * @param {SpliceAIResult | null | undefined} r - SpliceAI result to summarize
 * @returns {SummarisedSpliceAI | null} Condensed result with top 3 transcript scores, variant metadata, and non-zero score count, or null if no result
 */
export const summariseSpliceAI = function (r?: SpliceAIResult | null): SummarisedSpliceAI | null {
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
};

/**
 * Summarizes Pangolin results to top 3 transcript scores to reduce LLM token usage.
 *
 * Extracts the most critical information from Pangolin predictions to keep prompts concise
 * while maintaining analytical value. Returns null for undefined or null inputs.
 *
 * @param {PangolinResult | null | undefined} r - Pangolin result to summarize
 * @returns {SummarisedPangolin | null} Condensed result with top 3 transcript scores, variant metadata, and non-zero score count, or null if no result
 */
export const summarisePangolin = function (r?: PangolinResult | null): SummarisedPangolin | null {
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
};

/**
 * Builds OpenAI message array from chat history and API prediction results.
 *
 * Formats the conversation history and API results into OpenAI's chat completion format.
 * Summarizes API results and includes them as structured context in the latest user message.
 * Limits context to last 8000 characters to avoid token limits.
 *
 * @param {RequestContents[]} contents - Chat history with messages and responses
 * @param {string} systemPrompt - System prompt defining LLM behavior and task
 * @param {SpliceAIResult} [spliceai_result] - Optional SpliceAI predictions
 * @param {PangolinResult} [pangolin_result] - Optional Pangolin predictions
 * @param {MMSpliceResult[]} [mmsplice_result] - Optional MMSplice predictions by exon
 * @returns {OpenAI.Chat.Completions.ChatCompletionMessageParam[]} Formatted messages for OpenAI API
 */
export const buildLLMMessages = function (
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

  // Append the latest user message with structured results context
  // Limit context to last 8000 chars to avoid exceeding token limits
  const latest = history[history.length - 1];
  messages.push({
    role: 'user',
    content: `${latest.message}\n\n[structured_context]\n${JSON.stringify(context).slice(-8000, -1)}`
  });

  return messages;
};