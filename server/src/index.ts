import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import tempMailRouter from './tempMail.ts';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', tempMailRouter);

const PORT = process.env.API_PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
