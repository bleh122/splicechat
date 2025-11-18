/**
 * System prompts for OpenAI chat completions used in genomic variant analysis.
 * Prompts are loaded from .txt files for easier editing and version control.
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

const spliceAIInfo = readFileSync(__dirname + 'spliceAIInfo.txt', 'utf-8');

/**
 * System prompt for analyzing SpliceAI and Pangolin predictions.
 * Guides the LLM to provide structured analysis with result and details sections.
 */
export const analysisSystemPrompt = readFileSync(__dirname + 'analysisSystemPrompt.txt', 'utf-8') + spliceAIInfo;

/**
 * System prompt for answering natural language queries about variant results.
 * Used when user asks follow-up questions about previously analyzed variants.
 */
export const naturalLangSystemPrompt = readFileSync(__dirname + 'naturalLangSystemPrompt.txt', 'utf-8') + spliceAIInfo;

/**
 * System prompt for preprocessing natural language queries to extract variant specifications.
 * Determines if user is requesting a new variant analysis or asking a question.
 */
export const variantExtractionPrompt = readFileSync(__dirname + 'variantExtractionPrompt.txt', 'utf-8');
