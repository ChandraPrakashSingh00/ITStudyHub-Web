import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { upiId, upiEnabled } from './services/upi.js';

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set. Add it to server/.env');
    process.exit(1);
  }

  if (upiId() && !upiEnabled()) {
    console.warn('UPI_ID in server/.env is not a valid UPI ID (it looks like name@bank), so UPI payments are off');
  }

  try {
    await connectDB(process.env.MONGO_URI);
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Close the HTTP server and the DB connection cleanly on Ctrl+C / restart
  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
