/**
 * System prompts for OpenAI chat completions used in genomic variant analysis.
 * Prompts are loaded from .txt files for easier editing and version control.
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { join } from 'path';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

/**
 * Reference information about SpliceAI scores and interpretation.
 * Appended to analysis prompts to provide context for the LLM.
 */
const spliceAIInfo = readFileSync(join(__dirname, 'spliceAIInfo.txt'), 'utf-8');

/**
 * System prompt for analyzing SpliceAI and Pangolin predictions.
 * Guides the LLM to provide structured analysis with result and details sections.
 */
export const analysisSystemPrompt = readFileSync(join(__dirname, 'analysisSystemPrompt.txt'), 'utf-8') + spliceAIInfo;

/**
 * System prompt for answering natural language queries about variant results.
 * Used when user asks follow-up questions about previously analyzed variants.
 */
export const naturalLangSystemPrompt = readFileSync(join(__dirname, 'naturalLangSystemPrompt.txt'), 'utf-8') + spliceAIInfo;

/**
 * System prompt for preprocessing natural language queries to extract variant specifications.
 * Determines if user is requesting a new variant analysis or asking a question.
 */
export const variantExtractionPrompt = readFileSync(join(__dirname, 'variantExtractionPrompt.txt'), 'utf-8');
