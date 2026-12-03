import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import authRouter from './routes/auth.js';
import userRouter from './routes/user.js';
import planetRouter from './routes/planet.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Security and middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests or matching origins
    if (!origin || config.corsOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      return callback(null, true);
    }
    return callback(null, true); // Permissive in dev
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health & System status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'NASA Explorer Planetary API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mounted API routes
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/planet', planetRouter);
app.use('/api', planetRouter); // Also mounts /api/bodies cleanly

// Global Error Handler
app.use(errorHandler);

export default app;
