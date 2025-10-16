import { PangolinResult, call_pangolin } from '../apis/pangolin.js';
import { SpliceAIResult, call_splice_ai } from '../apis/spliceai.js';
import express, { Request, Response, json } from 'express';
import { CallOptions } from '../apis/common.js';
import OpenAI from 'openai';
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

// Todo: remove this line, it is here to silence the lint error
void (client);

// REST routes here
app.post('/query', async (req: Request, res: Response) => {
  const contents: RequestContents[] = req.body;
  const i = contents.length - 1;

  // obtain spliceAI and pangolin results
  let pangolin_result: PangolinResult | undefined = undefined;
  if (contents[i].variant) {
    await call_pangolin(contents[i].variant as CallOptions).then((out) => {
      pangolin_result = out;
    });
  } else {
    // assume no variant supplied, there are prev results (frontend needs to handle if there are neither)
    pangolin_result = contents[i].prev_results?.pangolin;
  }
  let spliceai_result: SpliceAIResult | undefined = undefined;
  if (contents[i].variant) {
    await call_splice_ai(contents[i].variant as CallOptions).then((out) => {
      spliceai_result = out;
    });
  } else {
    // assume no variant supplied, there are prev results (frontend needs to handle if there are neither)
    spliceai_result = contents[i].prev_results?.splice_ai;
  }

  // Todo: pass prev messages, responses, the spliceAI and pangolin results to the LLM with a pre-defined prompt

  // const response = await client.responses.create({
  //   model: 'x',
  //   instructions: 'xx',
  //   input: 'xx'
  // });

  // Todo: send back the pangolin, spliceAI and LLM response

  return res.json({ response: { pangolin_result, spliceai_result } });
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