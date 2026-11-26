import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import userRouter from './routes/userRoute.js';
import doctorRouter from './routes/doctorRoute.js';
import adminRouter from './routes/adminRoute.js';
import doctorModel from './models/doctorModel.js';
import { seedDoctors } from '../scripts/seedDoctors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 4000;

// Security Middleware: Helmet with Cross-Origin Resource Policy for local images
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS Policy
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, tests)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Dev fallback
    },
    credentials: true,
  })
);

// Body Parsing
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Global Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests from this IP. Please try again later.' },
});
app.use('/api', apiLimiter);

// Static Uploads Directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/user', userRouter);
app.use('/api/doctor', doctorRouter);
app.use('/api/admin', adminRouter);

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ ok: true });
});

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Med.Help Clinical API Service Active', mode: process.env.PAYMENT_MODE });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[Error Middleware]:', err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Server Initialization
export const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed doctors if collection is empty
    const docCount = await doctorModel.countDocuments();
    if (docCount === 0) {
      console.log('[Seed] Database empty. Running initial doctor seeder...');
      await seedDoctors();
    }

    const server = app.listen(port, () => {
      const dbInfo = mongoose.connection.client?.s?.url || (mongoose.connection.host ? `${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}` : 'MongoDB');
      console.log(`[Med.Help API] Server running on port ${port} (http://localhost:${port}) | Database: ${dbInfo}`);
    });
    return server;
  } catch (error) {
    console.error('[Startup Error]:', error);
    process.exit(1);
  }
};

// Start if invoked directly
if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer();
}

export default app;
