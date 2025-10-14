import express, { Request, Response, json } from 'express';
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

// create openai client
dotenv.config();
const client = new OpenAI({
  apiKey: process.env['OPENAI_API_KEY']
});

void (client);

// REST routes here
app.post('/query', async (req: Request, res: Response) => {
  // const query = req.body;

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