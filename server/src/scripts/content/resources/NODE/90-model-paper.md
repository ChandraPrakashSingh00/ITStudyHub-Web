---
title: Node.js & Express model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. What is Node.js?
2. Why is Node.js called non-blocking?
3. Differentiate `dependencies` and `devDependencies` in `package.json`.
4. What is the purpose of `package-lock.json`?
5. Differentiate `path.join()` and `path.resolve()`.
6. What is middleware in Express?
7. Differentiate `req.params` and `req.query` with an example.
8. Which status codes should a REST API return after successfully creating and successfully deleting a resource?
9. What is the purpose of a salt in password hashing?
10. Name the three parts of a JSON Web Token.

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Explain the phases of the Node.js event loop. Where do `process.nextTick` and `setImmediate` callbacks run?
2. Compare CommonJS and ES modules with examples of exporting and importing a function.
3. Explain the synchronous, callback and promise styles of the `fs` module. Write code to read a text file and write its contents in uppercase to another file.
4. Explain the types of middleware in Express with examples. Why does the order of middleware matter?
5. What is REST? Explain its principles and design the endpoints for a `courses` resource with methods and status codes.
6. Explain a Mongoose schema and model. Describe any five schema validation options.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. Explain the architecture of Node.js (V8, libuv, event loop and thread pool). Write a basic HTTP server using the `http` module that returns the current time as JSON at `/api/time` and a 404 JSON error for other paths.
2. Write an Express application that implements CRUD operations for a `products` resource stored in an array, with input validation, correct status codes, a 404 handler and an error-handling middleware.
3. Explain error handling in Express: the 404 handler, error-handling middleware and async errors in Express 5. Write a custom error class and a central error handler that maps errors to status codes.
4. Explain how to connect an Express app to MongoDB using Mongoose. Define a `Student` schema with validation, and write routes to create, list, update and delete students.
5. Explain the JWT-based authentication flow using bcrypt. Write register and login routes and a middleware that protects routes. List four other security practices for an Express API.

## Answer hints for Section A

1. Node.js is a JavaScript runtime built on the V8 engine and libuv that runs JavaScript outside the browser with event-driven, non-blocking I/O.
2. Slow I/O work (files, network, database) is handed off, and its callback runs later, so the main thread keeps serving other requests instead of waiting.
3. `dependencies` are needed to run the app (such as express); `devDependencies` are needed only during development (such as linters), installed with `npm install -D`.
4. It records the exact version of every installed package, including nested ones, so every install produces the same tree; it should be committed.
5. `path.join()` joins segments and normalises the result; `path.resolve()` always returns an absolute path, using the current directory if needed.
6. A function `(req, res, next)` that runs during the request–response cycle; it can change `req`/`res`, end the response or call `next()`.
7. `req.params` holds values from path segments (`/users/:id`); `req.query` holds key–value pairs after `?` (`/users?city=pune`).
8. 201 Created after a successful POST; 204 No Content (or 200 with a body) after a successful DELETE.
9. A random value added to each password before hashing, so identical passwords give different hashes and precomputed (rainbow) tables are useless.
10. Header, payload and signature, Base64URL-encoded and separated by dots.
