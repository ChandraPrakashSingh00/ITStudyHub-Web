---
title: Node.js Unit 3: MongoDB with Mongoose, JWT Authentication, Environment Variables and Security
type: notes
description: MongoDB concepts, Mongoose schemas, models, validation and CRUD, password hashing with bcrypt, JWT login and protected routes, .env files and API security basics.
---
A real API must store data permanently, know who is calling it, and protect itself from misuse. This unit connects Express to **MongoDB** using **Mongoose**, adds **authentication** with hashed passwords and **JSON Web Tokens (JWT)**, and covers **environment variables** and basic **API security**.

## MongoDB basics

**MongoDB** is a **NoSQL document database**. It stores data as **documents**: JSON-like objects saved in a binary format called **BSON**. Documents are grouped into **collections**. Each document has a unique `_id` field, which is an **ObjectId** by default.

```json
{
  "_id": "665f1c2e9b1d8c3a4f0e1a23",
  "title": "Express middleware",
  "tags": ["express", "middleware"]
}
```

| SQL (relational) | MongoDB |
|---|---|
| Database | Database |
| Table | Collection |
| Row | Document |
| Column | Field |
| Primary key | `_id` |
| Fixed schema | Flexible schema (documents in one collection can differ) |
| JOIN | Embedded documents, `$lookup`, or Mongoose `populate()` |

Run MongoDB locally or use a hosted service such as MongoDB Atlas.

## Mongoose

**Mongoose** is an **ODM (Object Data Modelling)** library. It adds **schemas**, **validation**, **middleware (hooks)** and easy query methods on top of the MongoDB driver.

### Connecting

```js
// src/index.js (after: npm install mongoose)
import mongoose from 'mongoose';
import app from './app.js';

try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(process.env.PORT || 5000, () => console.log('API ready'));
} catch (err) {
  console.error('Database connection failed:', err.message);
  process.exit(1);
}
```

### Schema and model

A **schema** defines the shape and rules of documents. A **model** is a class built from a schema; you use it to query and save documents.

```js
// src/models/Note.js
import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    subject: { type: String, required: true, enum: ['WEB', 'JS', 'REACT', 'NODE'] },
    pages: { type: Number, min: 1, default: 1 },
    tags: [String],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

export default mongoose.model('Note', noteSchema); // collection name: "notes"
```

Other options include `match` (regex), `lowercase`, `select: false` and `unique`. Note that **`unique` is not a validator**: it creates a unique index in MongoDB, and a duplicate insert fails with error code **11000**.

### CRUD with Mongoose

| Operation | Method |
|---|---|
| Create | `Model.create(data)` or `new Model(data).save()` |
| Read many | `Model.find(filter)` |
| Read one | `Model.findById(id)`, `Model.findOne(filter)` |
| Update | `Model.findByIdAndUpdate(id, update, options)`, `Model.updateMany(filter, update)` |
| Delete | `Model.findByIdAndDelete(id)`, `Model.deleteMany(filter)` |

All methods return promises (callbacks are no longer supported), so use `await`.

```js
// src/routes/notes.js
import { Router } from 'express';
import Note from '../models/Note.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const filter = req.query.subject ? { subject: String(req.query.subject) } : {};
  const notes = await Note.find(filter)
    .sort({ createdAt: -1 })         // newest first; add .skip() for pagination
    .limit(20)
    .populate('author', 'name');     // author id -> { _id, name }
  res.json(notes);
});

router.get('/:id', async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

router.post('/', protect, async (req, res) => {
  const { title, subject, pages, tags } = req.body ?? {};  // pick allowed fields only
  const note = await Note.create({ title, subject, pages, tags, author: req.user.id });
  res.status(201).json(note);
});

router.patch('/:id', protect, async (req, res) => {
  const { title, pages, tags } = req.body ?? {};
  const note = await Note.findByIdAndUpdate(
    req.params.id,
    { title, pages, tags },
    { returnDocument: 'after', runValidators: true } // return the updated doc, validate the update
  );
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

router.delete('/:id', protect, async (req, res) => {
  const note = await Note.findByIdAndDelete(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.sendStatus(204);
});

export default router;
```

Points to notice:

- By default `findByIdAndUpdate` returns the **old** document and does **not** run validators; the options fix both. Fields set to `undefined` in the update are ignored.
- Copying only the allowed fields from `req.body` stops a user from setting fields such as `author` or `role` themselves (a **mass assignment** attack).

### Handling Mongoose errors

```js
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (err.name === 'CastError') return res.status(400).json({ error: `Invalid ${err.path}` });
  if (err.code === 11000) return res.status(409).json({ error: 'Duplicate value' });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
```

A **CastError** comes from an invalid ObjectId, such as `findById('abc')`.

## Environment variables

Never write secrets such as the database URL or JWT key in code. Store them in **environment variables**, read through `process.env`.

```text
# .env (add this file to .gitignore)
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/itstudyhub
JWT_SECRET=replace-with-a-long-random-string
```

Load the file with `node --env-file=.env src/index.js` (built into modern Node.js), or with the `dotenv` package by adding `import 'dotenv/config';` as the first line of the entry file. Commit a **`.env.example`** with names but no values, and set real values in your hosting dashboard.

## Authentication with bcrypt and JWT

- **Authentication** checks *who* you are (login). Failure gives **401 Unauthorized**.
- **Authorisation** checks *what* you may do (for example, only admins can delete). Failure gives **403 Forbidden**.

### Step 1: store hashed passwords with bcrypt

Never store plain-text passwords. **Hashing** is one-way: you cannot get the password back from the hash. **bcrypt** is designed for passwords:

- It adds a random **salt** to each password, so two users with the same password get different hashes. The salt is stored inside the hash string.
- It is deliberately **slow**. The **cost factor** (salt rounds, often 10–12) doubles the work with each +1, which makes brute-force guessing expensive.

```js
// src/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs'; // pure-JS version; the native 'bcrypt' package has the same API

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
  },
  { timestamps: true }
);

// Hash only when the password is new or changed
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

export default mongoose.model('User', userSchema);
```

### Step 2: register and log in, issuing a JWT

A **JSON Web Token** is a signed string with three Base64URL-encoded parts: **header.payload.signature**. The server signs the payload (for example the user's id and role) with a secret key. The payload is encoded, not encrypted, so anyone can *read* it (never put passwords in it), but nobody can *change* it without breaking the signature. The server stores no sessions: JWT authentication is **stateless**.

```js
// src/routes/auth.js
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Email and an 8+ character password are required' });
  }
  if (await User.exists({ email })) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const user = await User.create({ name, email, password }); // pre-save hook hashes it
  res.status(201).json({ id: user.id, name: user.name, email: user.email });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const user = await User.findOne({ email }).select('+password');
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
  res.json({ token });
});

export default router;
```

The same message for "no such user" and "wrong password" avoids telling attackers which emails are registered.

### Step 3: protect routes with middleware

The client sends the token in a header: `Authorization: Bearer <token>`.

```js
// src/middleware/auth.js
import jwt from 'jsonwebtoken';

export function protect(req, res, next) {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Login required' });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role, iat, exp }
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export const allowRoles = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'Forbidden' });

// Usage: router.delete('/:id', protect, allowRoles('admin'), deleteNote);
```

**Where should the client keep the token?** `localStorage` is simple, but any XSS bug lets an attacker's script read it. An **httpOnly cookie** cannot be read by JavaScript, but then you must guard against CSRF (for example with `SameSite` cookies). Keep tokens short-lived, because a JWT cannot easily be cancelled before it expires.

## Security basics

| Risk | Basic protection |
|---|---|
| Leaked secrets | `.env` + `.gitignore`; different secrets for development and production |
| Stolen passwords | bcrypt hashing; never log or return password fields (`select: false`) |
| Brute-force login | Rate limiting, such as `express-rate-limit` on `/login` |
| NoSQL injection | Check types (`typeof email === 'string'`), validate input, or `mongoose.set('sanitizeFilter', true)` |
| Missing security headers | `helmet()` sets headers such as `X-Content-Type-Options` |
| Unwanted cross-origin calls | `cors({ origin: 'https://your-frontend.com' })` instead of allowing every origin |
| Huge request bodies | `express.json({ limit: '10kb' })` |
| Vulnerable packages | `npm audit` and regular updates |

Also use HTTPS everywhere, and send short, generic error messages to clients while logging full details on the server.

**NoSQL injection example**: if a login handler passes `req.body.email` straight into a query and an attacker sends `{ "email": { "$ne": null } }`, the filter matches *any* user. Checking that the value is a string blocks this.

```js
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }));
```

For larger projects, validate every request body with a schema library such as Zod, Joi or express-validator.

## Quick revision

- MongoDB stores BSON documents in collections; every document has a unique `_id`.
- Mongoose gives schemas, validation, hooks and models; `unique` is an index, not a validator.
- Use `{ returnDocument: 'after', runValidators: true }` with `findByIdAndUpdate`.
- Map `ValidationError` and `CastError` to 400 and duplicate key `11000` to 409.
- Secrets live in `.env` (never committed), read through `process.env`.
- bcrypt = salted, slow, one-way hashing; check passwords with `bcrypt.compare()`.
- A JWT is header.payload.signature: signed, not encrypted; send it as `Authorization: Bearer <token>`.
- 401 = not authenticated, 403 = not allowed; add helmet, CORS rules, rate limiting and input validation.

## Important exam questions

1. Compare MongoDB with a relational database. Explain documents, collections and `_id`.
2. What is Mongoose? Explain schema, model and validation with an example.
3. Write Express routes that perform CRUD operations on a MongoDB collection using Mongoose.
4. Why should passwords be hashed? Explain salting and the working of bcrypt.
5. What is a JWT? Explain its structure and the complete token-based login flow.
6. Write a middleware to protect routes using JWT, and another for role-based authorisation.
7. What are environment variables? How are they used in a Node.js project?
8. Explain five security practices for a Node.js and Express REST API.
