import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import studentRoutes from './routes/studentRoutes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', studentRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Student Encryption Server is healthy.' });
});

export default app;
