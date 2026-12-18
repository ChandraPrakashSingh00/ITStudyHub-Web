---
title: Node.js Unit 1: Node Basics, Modules, npm, the Event Loop, fs and path
type: notes
description: What Node.js is, running scripts, CommonJS and ES modules, npm and package.json, the event loop phases, and the fs, path, events and http core modules.
---
**Node.js** lets you run JavaScript outside the browser, so the same language can power the server, command-line tools and build tools. This unit explains how Node works, how to organise code into modules, how to manage packages with **npm**, how the **event loop** handles many requests on one thread, and how to use core modules such as **fs**, **path**, **events** and **http**.

## What is Node.js?

Node.js is an open-source, cross-platform **JavaScript runtime** built on Google's **V8** engine (the same engine used in Chrome). A library called **libuv** provides the event loop and a small thread pool for tasks such as file access.

### Key features

- **Non-blocking, asynchronous I/O**: while waiting for a file, database or network reply, Node handles other work instead of sitting idle.
- **Event-driven**: code reacts to events (a request arrived, a file finished reading).
- **Single-threaded event loop**: your JavaScript runs on one main thread, which avoids most locking problems.
- **npm**: a huge package registry with ready-made libraries for almost everything.
- **One language** for frontend and backend (the idea behind the MERN stack).

**Good for**: REST APIs, real-time apps (chat, notifications), streaming, microservices, CLI tools.
**Not ideal for**: long CPU-heavy work (video encoding, large calculations) on the main thread, because it blocks every other request. Such work can be moved to **worker threads** or a separate service.

### Browser JavaScript vs Node.js

| | Browser | Node.js |
|---|---|---|
| Global object | `window` | `global` (both have `globalThis`) |
| DOM and `document` | Available | Not available |
| File system access | No | Yes (`fs` module) |
| Modules | ES modules | ES modules and CommonJS |
| Typical job | User interface | Servers, tools, scripts |

## Running Node.js

```bash
node -v             # check the installed version
node                # open the REPL (Read-Eval-Print Loop); exit with .exit
node app.js         # run a file
node --watch app.js # re-run automatically when files change
```

The global **`process`** object describes the running program:

```js
console.log(process.argv);          // command-line arguments array
console.log(process.env.NODE_ENV);  // environment variables
console.log(process.cwd());         // current working directory
console.log(process.platform);      // 'win32', 'linux', 'darwin'
```

## Modules

Each file in Node is a **module** with its own scope. Node supports two systems.

### CommonJS (older, still common)

```js
// math.cjs
function add(a, b) { return a + b; }
module.exports = { add };
```

```js
// app.cjs
const { add } = require('./math.cjs');
console.log(add(2, 3)); // 5
```

### ES modules (modern standard)

Add `"type": "module"` to `package.json` (or use the `.mjs` extension):

```js
// math.js
export function add(a, b) { return a + b; }
```

```js
// app.js
import { add } from './math.js'; // the file extension is required
console.log(add(2, 3)); // 5
```

In ES modules, `__dirname` and `__filename` do not exist. Use `import.meta.dirname` and `import.meta.filename` (available in current Node versions).

### Three kinds of modules

1. **Core (built-in) modules**: `fs`, `path`, `http`, `os`, `events`, `crypto`, `url`. Import them with the `node:` prefix: `import fs from 'node:fs';`
2. **Local modules**: your own files, imported with a relative path (`./routes/users.js`).
3. **Third-party modules**: packages installed from npm (`import express from 'express';`).

## npm and package.json

**npm** (Node Package Manager) installs packages and runs project scripts. It comes with Node.js.

| Command | What it does |
|---|---|
| `npm init -y` | Create a `package.json` with default values |
| `npm install express` | Install a package and add it to `dependencies` |
| `npm install -D nodemon` | Install a development-only package (`devDependencies`) |
| `npm install` | Install everything listed in `package.json` |
| `npm uninstall express` | Remove a package |
| `npm run dev` | Run the `dev` script |
| `npm outdated` / `npm audit` | Find old packages / known security problems |
| `npx <tool>` | Run a package's command without installing it globally |

```json
{
  "name": "notes-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/index.js",
    "dev": "node --watch src/index.js"
  },
  "dependencies": {
    "express": "^5.1.0"
  },
  "devDependencies": {
    "eslint": "^9.0.0"
  }
}
```

- **dependencies** are needed to run the app; **devDependencies** only during development (linters, test tools).
- Versions follow **semantic versioning** `MAJOR.MINOR.PATCH`. `^5.1.0` allows any `5.x.x` from 5.1.0 up; `~5.1.0` allows only `5.1.x` patches.
- **package-lock.json** records the exact installed versions so every machine installs the same tree. Commit it.
- **node_modules** holds the installed code. Never commit it; add it to `.gitignore` and run `npm install` to recreate it.

## The event loop

The **event loop** is how a single thread serves thousands of connections. Slow operations (disk, network, timers) are handed to the operating system or libuv's thread pool. When one finishes, its **callback** is queued, and the event loop runs it when the call stack is free.

### Phases of the event loop

Each turn (tick) of the loop goes through these phases in order:

1. **Timers**: run callbacks of `setTimeout` and `setInterval` whose time has come.
2. **Pending callbacks**: some system-level I/O callbacks deferred from the previous turn.
3. **Idle, prepare**: used internally.
4. **Poll**: get new I/O events and run their callbacks (file reads, incoming requests); wait here if there is nothing else to do.
5. **Check**: run `setImmediate` callbacks.
6. **Close callbacks**: such as `socket.on('close')`.

Between callbacks, Node empties two high-priority queues: the **`process.nextTick` queue** and the **promise microtask queue**.

```js
import { readFile } from 'node:fs';

readFile(import.meta.filename, () => {
  setTimeout(() => console.log('5. setTimeout'), 0);
  setImmediate(() => console.log('4. setImmediate'));
  Promise.resolve().then(() => console.log('3. promise'));
  process.nextTick(() => console.log('2. nextTick'));
  console.log('1. synchronous code');
});
```

```text
1. synchronous code
2. nextTick
3. promise
4. setImmediate
5. setTimeout
```

Inside an I/O callback we are in the poll phase, so the **check** phase (`setImmediate`) comes before the next **timers** phase. At the top level of the main file, the order of `setTimeout(..., 0)` and `setImmediate` is not guaranteed, and in an ES module promise callbacks may run before `nextTick` ones. Never write code that depends on these small ordering details.

### Do not block the event loop

```js
import { readFileSync } from 'node:fs';
// Inside a request handler this freezes ALL users until the file is read:
const data = readFileSync('big.csv', 'utf8');
```

Use the asynchronous versions in servers. Synchronous calls are fine in one-off scripts and at startup.

## The fs module

The **fs** (file system) module reads and writes files. It has three styles of API:

| Style | Example | Notes |
|---|---|---|
| Synchronous | `fs.readFileSync(file, 'utf8')` | Blocks; OK in scripts |
| Callback | `fs.readFile(file, 'utf8', (err, data) => {})` | Error-first callback |
| Promise | `await fs.promises.readFile(file, 'utf8')` or `node:fs/promises` | Recommended in modern code |

```js
import { readFile, writeFile, appendFile, mkdir, readdir, rm } from 'node:fs/promises';

try {
  await mkdir('data', { recursive: true });
  await writeFile('data/notes.txt', 'Unit 1: Node basics\n');
  await appendFile('data/notes.txt', 'Unit 2: Express\n');
  const text = await readFile('data/notes.txt', 'utf8');
  console.log(text);
  console.log(await readdir('data'));
  await rm('data', { recursive: true }); // clean up
} catch (err) {
  console.error('File error:', err.message);
}
```

```text
Unit 1: Node basics
Unit 2: Express

[ 'notes.txt' ]
```

For very large files, use **streams** (`fs.createReadStream`, `fs.createWriteStream`), which process data in small chunks instead of loading the whole file into memory.

## The path module

File paths use `/` on Linux and macOS but `\` on Windows. The **path** module builds paths correctly on every system.

```js
import path from 'node:path';

const file = '/home/asha/project/src/index.js';
console.log(path.basename(file));        // index.js
console.log(path.extname(file));         // .js
console.log(path.dirname(file));         // /home/asha/project/src
console.log(path.join('src', 'routes', '..', 'models', 'user.js')); // src/models/user.js
console.log(path.resolve('uploads'));    // absolute path from the current directory

const uploadsDir = path.join(import.meta.dirname, 'uploads'); // folder next to this file
```

`path.join()` joins segments and normalises `..`; `path.resolve()` always returns an **absolute** path. (Output shown is for Linux or macOS; Windows prints backslashes.)

## The events module

Many Node objects (servers, streams) are **event emitters**. You can create your own:

```js
import { EventEmitter } from 'node:events';

const shop = new EventEmitter();
shop.on('order', (item, qty) => console.log(`Order received: ${qty} x ${item}`));
shop.once('order', () => console.log('First order of the day!'));

shop.emit('order', 'Notebook', 3);
shop.emit('order', 'Pen', 10);
```

```text
Order received: 3 x Notebook
First order of the day!
Order received: 10 x Pen
```

`on` adds a listener, `once` adds a listener that runs only one time, and `emit` fires the event with arguments.

## A basic HTTP server

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Hello from Node.js');
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(3000, () => console.log('Server on http://localhost:3000'));
```

Handling every URL and method with `if` statements quickly becomes messy, which is why we use **Express** (Unit 2).

## Quick revision

- Node.js is a JavaScript runtime built on V8 and libuv, with non-blocking, event-driven I/O.
- It suits I/O-heavy apps; CPU-heavy work blocks the single main thread.
- CommonJS uses `require`/`module.exports`; ES modules use `import`/`export` with `"type": "module"`.
- `dependencies` run the app, `devDependencies` help develop it; commit `package-lock.json`, not `node_modules`.
- Event loop phases: timers, pending callbacks, idle/prepare, poll, check, close callbacks.
- `nextTick` and promise microtasks run between callbacks, before the loop moves on.
- Prefer `node:fs/promises` in servers; use streams for large files; use `path.join` for paths.
- `EventEmitter` uses `on`, `once` and `emit`; `http.createServer` makes a basic server.

## Important exam questions

1. What is Node.js? Explain its architecture and main features.
2. Why is Node.js called single-threaded yet able to handle many concurrent requests?
3. Differentiate CommonJS and ES modules. Explain the types of modules in Node.js.
4. What is npm? Explain `package.json`, semantic versioning and the role of `package-lock.json`.
5. Explain the phases of the Node.js event loop. Where do `process.nextTick` and `setImmediate` fit?
6. Differentiate synchronous and asynchronous file operations with examples of the `fs` module.
7. Explain any four methods of the `path` module.
8. Write a Node.js program using `EventEmitter`, and another that creates a basic HTTP server.
