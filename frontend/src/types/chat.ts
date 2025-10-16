export type Sender = "user" | "assistant";

export interface Message {
  id: string;
  role: Sender;
  content: string;
  createdAt: number;              
  status?: "sending" | "sent" | "error";
  detailsHtml?: string;              
}