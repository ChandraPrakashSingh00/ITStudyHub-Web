// Entry point on Vercel, instead of index.js: client/vercel.json sends every /api and /uploads request to
// client/api/index.js, which runs this. Requests share one database connection while the function stays warm.
import app from './app.js';
import { connectDB } from './config/db.js';

// A NODE_ENV copied from a local .env would show internal error messages to visitors
process.env.NODE_ENV = 'production';

// Links in emails point to the live site, also when CLIENT_URL was left out or copied from a local .env
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (site && (!process.env.CLIENT_URL || process.env.CLIENT_URL.includes('localhost'))) {
  process.env.CLIENT_URL = `https://${site}`;
}

// Vercel puts the visitor's address in X-Forwarded-For; the rate limits need it
app.set('trust proxy', 1);

let connecting = null;
function connect() {
  connecting ??= connectDB(process.env.MONGO_URI, { maxPoolSize: 10 }).catch((err) => {
    connecting = null; // try again on the next request
    throw err;
  });
  return connecting;
}

function unavailable(res, message) {
  res.statusCode = 503;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ message }));
}

export default async function handler(req, res) {
  const missing = ['MONGO_URI', 'JWT_SECRET'].filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    return unavailable(res, `The server is not set up yet: add ${missing.join(' and ')} in the Vercel project settings and redeploy`);
  }
  try {
    await connect();
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    return unavailable(res, 'The database is not reachable right now, please try again in a minute');
  }
  return app(req, res);
}
