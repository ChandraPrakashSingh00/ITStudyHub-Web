import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { dbState } from './config/db.js';
import apiRoutes from './routes/index.js';
import { sendUploadedFile } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

// Uploaded notes / papers: GET /uploads/<filename>
// Mounted before the global CSP so browsers can show PDFs inline, and without X-Frame-Options so the
// app's preview window can embed them. Only document/image types can be uploaded.
app.get(
  '/uploads/:filename',
  helmet({ contentSecurityPolicy: false, frameguard: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }),
  sendUploadedFile
);

// Security headers. cross-origin lets the React app (another port) load uploaded files.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
// The Razorpay webhook is checked against the exact bytes it was sent with
app.use(
  express.json({
    limit: '1mb',
    verify: (req, res, buf) => {
      if (req.originalUrl.startsWith('/api/payments/webhook')) req.rawBody = buf;
    },
  })
);

// Health check: shows whether the server and the database are up
app.get('/api/health', (req, res) => {
  const db = dbState();
  const ok = db === 'connected';
  res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'error', db });
});

app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
