import express, { Request, Response, json } from 'express';
import { CallOptions } from '../apis/common';
import OpenAI from 'openai';
import { PangolinResult } from '../apis/pangolin';
import { SpliceAIResult } from '../apis/spliceai';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import process from 'process';

const PORT = 8080;
const HOSTNAME = 'localhost';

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

void (client);

// REST routes here
app.post('/query', async (req: Request, res: Response) => {
  const contents: RequestContents[] = req.body;
  void (contents);

  /* do spliceai, pangolin logic */

  // const response = await client.responses.create({
  //   model: 'x',
  //   instructions: 'xx',
  //   input: 'xx'
  // });

  return res.json({ response: 'sample' });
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