import express, { Request, Response, json } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import process from 'process';

const PORT = 8080;
const HOSTNAME = 'localhost';

const app = express();
app.use(json());
app.use(cors());
app.use(morgan('dev'));

// REST routes here
app.get('/', (req: Request, res: Response) => {
  return res.json({ response: 'hello world' });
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