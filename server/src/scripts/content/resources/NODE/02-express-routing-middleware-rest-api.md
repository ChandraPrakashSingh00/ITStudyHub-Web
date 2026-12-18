---
title: Node.js Unit 2: Express Routing, Middleware, REST API Design and Error Handling
type: notes
description: Building servers with Express 5: routes, params and query strings, the request and response objects, middleware, REST API design, a CRUD API and error handling.
---
Writing a server with the plain `http` module means parsing URLs, bodies and headers by hand. **Express** is a small, flexible web framework for Node.js that handles this for you with **routing** and **middleware**. This unit builds a complete REST API with Express 5 and shows how to design endpoints and handle errors properly.

## Getting started with Express

```bash
mkdir notes-api && cd notes-api
npm init -y
npm install express
```

Add `"type": "module"` to `package.json`, then create `index.js`:

```js
import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // parse JSON request bodies into req.body

app.get('/', (req, res) => {
  res.send('Notes API is running');
});

app.listen(PORT, (error) => {
  if (error) throw error;            // e.g. the port is already in use
  console.log(`Server on http://localhost:${PORT}`);
});
```

Run it with `node --watch index.js` and open the URL in a browser.

## Routing

A **route** is a combination of an **HTTP method**, a **path** and a **handler** function:

```text
app.METHOD(PATH, HANDLER)  // app.get, app.post, app.put, app.patch, app.delete
```

### Route parameters and query strings

```js
// GET /api/students/42
app.get('/api/students/:id', (req, res) => {
  res.json({ id: req.params.id }); // { "id": "42" } (params are always strings)
});

// GET /api/students?course=bca&page=2
app.get('/api/students', (req, res) => {
  const { course, page = '1' } = req.query;
  res.json({ course, page: Number(page) });
});
```

| Source | Example URL / request | Access with |
|---|---|---|
| Route parameter | `/students/42` | `req.params.id` |
| Query string | `/students?course=bca` | `req.query.course` |
| Request body | JSON sent with POST/PUT/PATCH | `req.body` (needs `express.json()`) |
| Headers | `Authorization: Bearer ...` | `req.get('Authorization')` or `req.headers.authorization` |

### Useful response methods

| Method | Use |
|---|---|
| `res.json(obj)` | Send JSON (sets `Content-Type: application/json`) |
| `res.send(data)` | Send a string, Buffer or object |
| `res.status(code)` | Set the status code; chainable: `res.status(201).json(...)` |
| `res.sendStatus(204)` | Send only a status code |
| `res.redirect('/login')` | Redirect to another URL |
| `res.set(header, value)` | Set a response header |

Send exactly **one** response per request. Calling `res.json()` twice causes the error "Cannot set headers after they are sent".

### Express Router

As the app grows, group related routes in separate files with **`express.Router()`**:

```js
// routes/students.js
import { Router } from 'express';

const router = Router();
router.get('/', (req, res) => res.json([]));          // GET /api/students
router.get('/:id', (req, res) => res.json({ id: req.params.id }));
export default router;
```

```js
// index.js
import studentRoutes from './routes/students.js';
app.use('/api/students', studentRoutes); // mount the router under a prefix
```

## Middleware

**Middleware** is a function that runs **between** the request arriving and the response being sent. It receives `req`, `res` and `next`, and it can:

1. Run any code (logging, timing).
2. Change `req` or `res` (for example, attach `req.user`).
3. End the request by sending a response (for example, 401 Unauthorized).
4. Call **`next()`** to pass control to the next middleware or route.

If a middleware neither responds nor calls `next()`, the request hangs.

```js
function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start}ms`);
  });
  next();
}

app.use(logger);                       // runs for every request
app.get('/admin', checkAdmin, handler); // runs only for this route
```

**Order matters**: middleware runs in the order it is registered with `app.use()`, so put `express.json()` and the logger before the routes, and the error handler last.

### Types of middleware

| Type | Example |
|---|---|
| Application-level | `app.use(logger)` |
| Router-level | `router.use(requireLogin)` |
| Built-in | `express.json()`, `express.urlencoded({ extended: true })`, `express.static('public')` |
| Third-party | `cors()`, `helmet()`, `morgan('dev')`, `express-rate-limit` |
| Error-handling | A function with **four** parameters `(err, req, res, next)` |

## REST API design

**REST** (Representational State Transfer) is an architectural style for web APIs. Its main ideas:

- Everything is a **resource** identified by a URL, named with **plural nouns**: `/api/books`, not `/api/getBooks`.
- **HTTP methods** say what to do with the resource.
- **Stateless**: each request carries everything needed (such as a token); the server keeps no client session between requests.
- Data is usually exchanged as **JSON**, with meaningful **status codes**.
- A uniform, predictable interface: once you know one resource, you can guess the others.

| Action | Method and path | Success status |
|---|---|---|
| List all books | `GET /api/books` | 200 OK |
| Get one book | `GET /api/books/:id` | 200 OK (404 if missing) |
| Create a book | `POST /api/books` | 201 Created |
| Replace a book | `PUT /api/books/:id` | 200 OK |
| Update some fields | `PATCH /api/books/:id` | 200 OK |
| Delete a book | `DELETE /api/books/:id` | 204 No Content |

More good practices:

- **Nested resources** for relationships: `GET /api/books/7/reviews`.
- **Filtering, sorting and pagination** with query strings: `/api/books?author=sharma&sort=price&page=2&limit=10`.
- **Versioning**: `/api/v1/books`, so old clients keep working after changes.
- A **consistent error format**, such as `{ "error": "Book not found" }`.

**PUT vs PATCH**: PUT replaces the whole resource with the data sent; PATCH changes only the fields sent. PUT, GET and DELETE are **idempotent** (repeating them has the same effect); POST is not, because each call creates a new resource.

## A complete CRUD API

This example stores data in an array. In Unit 3 we replace the array with MongoDB.

```js
import express from 'express';

const app = express();
app.use(express.json());

let books = [
  { id: 1, title: 'Learning Node', price: 450 },
  { id: 2, title: 'Express in Practice', price: 520 },
];
let nextId = 3;

// READ all, with an optional ?maxPrice= filter
app.get('/api/books', (req, res) => {
  const max = Number(req.query.maxPrice);
  res.json(max ? books.filter((b) => b.price <= max) : books);
});

// READ one
app.get('/api/books/:id', (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});

// CREATE
app.post('/api/books', (req, res) => {
  const { title, price } = req.body ?? {};
  if (!title || typeof price !== 'number') {
    return res.status(400).json({ error: 'title and numeric price are required' });
  }
  const book = { id: nextId++, title, price };
  books.push(book);
  res.status(201).json(book);
});

// UPDATE some fields
app.patch('/api/books/:id', (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  const { title, price } = req.body ?? {};
  if (title !== undefined) book.title = title;
  if (price !== undefined) book.price = price;
  res.json(book);
});

// DELETE
app.delete('/api/books/:id', (req, res) => {
  const before = books.length;
  books = books.filter((b) => b.id !== Number(req.params.id));
  if (books.length === before) return res.status(404).json({ error: 'Book not found' });
  res.sendStatus(204);
});

app.listen(3000, () => console.log('Books API on port 3000'));
```

Test it with Postman, Thunder Client or `curl`:

```bash
curl http://localhost:3000/api/books
curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"Node Basics","price":300}'
curl -X DELETE http://localhost:3000/api/books/1
```

In Express 5, `req.body` is `undefined` when no body was sent or no parser ran, so `req.body ?? {}` avoids a crash when destructuring.

## Error handling

### 404 handler and error-handling middleware

```js
// After all routes: no route matched
app.use((req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.originalUrl}` });
});

// Last of all: the central error handler (four parameters!)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
  });
});
```

Express recognises an error handler by its **four** parameters. It runs when a handler throws, or calls `next(err)`.

### Async errors in Express 5

In Express 5, if an `async` route handler throws or returns a rejected promise, the error is **automatically passed** to the error handler. In Express 4 you needed `try...catch` with `next(err)` in every async route.

```js
class AppError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

app.get('/api/books/:id/reviews', async (req, res) => {
  const reviews = await loadReviews(req.params.id); // may reject: Express 5 forwards it
  if (!reviews) throw new AppError('No reviews found', 404);
  res.json(reviews);
});
```

Good practice: never send stack traces or database messages to clients in production; log them on the server and send a short message.

### Other Express 5 changes to know

| Express 4 | Express 5 |
|---|---|
| Wildcard `app.get('*', ...)` | Wildcards need a name: `app.get('/*splat', ...)` |
| Optional parameter `/:file.:ext?` | Braces: `/:file{.:ext}` |
| Async errors need `next(err)` | Rejected promises go to the error handler automatically |
| `req.body` defaults to `{}` | `req.body` is `undefined` without a body parser |
| `app.del()`, `req.param()` | Removed |

## Quick revision

- Express adds routing and middleware on top of Node's `http` module.
- `req.params` (path), `req.query` (query string), `req.body` (needs `express.json()`).
- Send one response per request; chain `res.status(code).json(data)`.
- Middleware `(req, res, next)` must respond or call `next()`; registration order matters.
- Error handlers take four parameters `(err, req, res, next)` and go last; a 404 handler goes after the routes.
- REST: plural noun URLs, HTTP methods as verbs, stateless requests, JSON, correct status codes.
- POST → 201 Created, DELETE → 204 No Content, missing resource → 404, bad input → 400.
- Express 5 forwards async errors automatically and uses named wildcards such as `/*splat`.

## Important exam questions

1. What is Express.js? What advantages does it have over the core `http` module?
2. Explain routing in Express. Differentiate `req.params`, `req.query` and `req.body`.
3. What is middleware? Explain its types and the role of `next()` with an example.
4. Write a custom logging middleware and an error-handling middleware in Express.
5. What is REST? Explain its principles and design REST endpoints for a library system.
6. Differentiate PUT and PATCH. Which HTTP methods are idempotent?
7. Write an Express program implementing CRUD operations for a `products` resource.
8. How are errors handled in Express? What changed for async handlers in Express 5?
