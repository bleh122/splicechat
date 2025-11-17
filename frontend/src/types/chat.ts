/**
 * Type definitions for chat interface messages.
 */

/**
 * Message sender role.
 * - 'user': Message from the user
 * - 'assistant': Message from the AI assistant
 */
export type Sender = 'user' | 'assistant';

/**
 * Chat message with content and metadata.
 *
 * @property {string} id - Unique message identifier
 * @property {Sender} role - Sender role (user or assistant)
 * @property {string} content - Message text content
 * @property {number} createdAt - Unix timestamp of message creation
 * @property {'sending' | 'sent' | 'error'} [status] - Message delivery status
 * @property {string} [detailsHtml] - Optional HTML/Markdown for expandable details
 */
export interface Message {
  id: string;
  role: Sender;
  content: string;
  createdAt: number;
  status?: 'sending' | 'sent' | 'error';
  detailsHtml?: string;
}