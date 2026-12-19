import mongoose from 'mongoose';

const STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function dbState() {
  return STATES[mongoose.connection.readyState] ?? 'unknown';
}

const conn = mongoose.connection;
conn.on('connected', () => console.log(`MongoDB connected: ${conn.host}:${conn.port}/${conn.name}`));
conn.on('error', (err) => console.error('MongoDB error:', err.message));
conn.on('disconnected', () => console.warn('MongoDB disconnected'));

export async function connectDB(uri, options) {
  if (!uri) {
    throw new Error('MONGO_URI is not set. Add it to server/.env');
  }

  // Ignore query filter fields that are not in the schema
  mongoose.set('strictQuery', true);

  // Fail fast (5s) if the database is unreachable instead of hanging
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...options });
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
