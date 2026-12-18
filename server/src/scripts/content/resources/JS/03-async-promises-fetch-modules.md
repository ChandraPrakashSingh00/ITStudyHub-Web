---
title: JavaScript Unit 3: Asynchronous JavaScript, Promises, async/await, Fetch and Modules
type: notes
description: The event loop, callbacks, promises and their combinators, async/await with error handling, calling APIs with fetch, and ES modules.
---
Loading data from a server, reading a file or waiting for a timer takes time, and JavaScript cannot afford to freeze the page while it waits. This unit explains how JavaScript handles such **asynchronous** work using the **event loop**, **callbacks**, **promises** and **async/await**, how to call APIs with **fetch**, and how to split code into **modules**.

## Synchronous vs asynchronous code

**Synchronous** code runs line by line; each line waits for the previous one to finish. **Asynchronous** code starts a task (a timer, a network request) and moves on; the result is handled later when it is ready.

JavaScript is **single-threaded**: it has one **call stack** and runs one piece of code at a time. Slow tasks are handed to the environment (the browser's Web APIs or Node's libuv), which notifies JavaScript when they finish.

## The event loop

The pieces involved:

- **Call stack**: where functions run, one at a time.
- **Web APIs / Node APIs**: handle timers, network and file operations in the background.
- **Task queue (macrotask queue)**: callbacks from `setTimeout`, `setInterval`, events and I/O.
- **Microtask queue**: promise callbacks (`then`, `catch`, `finally`, code after `await`) and `queueMicrotask`.
- **Event loop**: when the call stack is empty, it first runs **all** microtasks, then takes **one** task from the task queue, and repeats.

```js
console.log('1: start');

setTimeout(() => console.log('2: timeout'), 0);

Promise.resolve().then(() => console.log('3: promise'));

console.log('4: end');
```

```text
1: start
4: end
3: promise
2: timeout
```

Synchronous code runs first. Then microtasks (the promise) run before the next task (the timer), even though the timer's delay is 0. A delay of 0 means "as soon as possible after the current code", not "immediately".

## Callbacks

A **callback** is a function passed to another function to be called later.

```js
function loadUser(id, callback) {
  setTimeout(() => {
    if (id <= 0) callback(new Error('Invalid id'));
    else callback(null, { id, name: 'Asha' });
  }, 500);
}

loadUser(1, (err, user) => {
  if (err) return console.error(err.message);
  console.log(user.name); // Asha (after 0.5 s)
});
```

This **error-first** style is common in older Node.js code. When one async step depends on another, callbacks nest inside callbacks. This deep, hard-to-read nesting is called **callback hell** (or the pyramid of doom), and error handling has to be repeated at every level. Promises solve this.

## Promises

A **promise** is an object representing a value that will be available in the future. It is in one of three states:

| State | Meaning |
|---|---|
| Pending | The operation has not finished yet |
| Fulfilled | It finished successfully with a value |
| Rejected | It failed with a reason (an error) |

Once fulfilled or rejected, the promise is **settled** and never changes again.

### Creating and using a promise

```js
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getMarks(roll) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (roll === 101) resolve({ roll, marks: 88 });
      else reject(new Error(`No result for roll ${roll}`));
    }, 300);
  });
}

getMarks(101)
  .then((result) => {
    console.log('Marks:', result.marks);
    return wait(200);          // returning a promise continues the chain
  })
  .then(() => getMarks(999))
  .catch((err) => console.log('Error:', err.message))
  .finally(() => console.log('Done'));
```

```text
Marks: 88
Error: No result for roll 999
Done
```

- `then()` runs on success and returns a **new promise**, so calls can be **chained** in a flat list.
- `catch()` handles a rejection from **any** earlier step.
- `finally()` runs either way, for clean-up such as hiding a loading spinner.

### Running promises together

| Method | Settles when | Result |
|---|---|---|
| `Promise.all([...])` | All fulfil, or the first one rejects | Array of values, or the first error |
| `Promise.allSettled([...])` | All settle | Array of `{ status, value }` / `{ status, reason }` objects |
| `Promise.race([...])` | The first one settles (either way) | That value or error |
| `Promise.any([...])` | The first one fulfils | That value; `AggregateError` if all reject |

## async and await

**async/await** is cleaner syntax built on promises. It lets asynchronous code read like synchronous code.

- An `async` function **always returns a promise**.
- `await` pauses the async function until the promise settles, then gives its value (or throws its error). Other code keeps running meanwhile; only this function waits.
- Use `try...catch` for errors.

```js
const delay = (ms, value) => new Promise((res) => setTimeout(() => res(value), ms));

async function showDashboard() {
  try {
    const user = await delay(300, 'Asha');
    const course = await delay(300, 'BCA');
    console.log(`${user} - ${course}`);
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

async function parallel() {
  console.time('parallel');
  const [a, b] = await Promise.all([delay(300, 'A'), delay(300, 'B')]);
  console.log(a, b);
  console.timeEnd('parallel'); // about 300 ms, not 600 ms
}

await showDashboard();
await parallel();
```

The two `await`s in `showDashboard` run **one after the other** (about 600 ms total). When tasks do not depend on each other, start them together with `Promise.all` to save time. **Top-level await**, as in the last two lines, works only inside ES modules.

## Calling APIs with fetch

`fetch()` sends an HTTP request and returns a promise for a **Response** object. It is built into browsers and into Node.js 18 and later.

### GET request

```js
async function getPost(id) {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}`);
  }
  const post = await res.json();   // parsing the body is also async
  return post;
}

try {
  const post = await getPost(1);
  console.log(post.title);
} catch (err) {
  console.error(err.message);
}
```

**Important**: `fetch` rejects only on **network failure** (no internet, DNS error, request blocked). An HTTP error such as 404 or 500 still **fulfils** the promise, so you must check `res.ok` (true for status 200–299) or `res.status` yourself.

### POST request with JSON

```js
const res = await fetch('https://jsonplaceholder.typicode.com/posts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Notes', body: 'Unit 3', userId: 1 }),
});
console.log(res.status);       // 201
console.log(await res.json()); // the created object with an id
```

- `JSON.stringify()` turns an object into a JSON string; `res.json()` parses JSON back into an object.
- Send a token with `headers: { Authorization: 'Bearer <token>' }`.
- Cancel a slow request with `AbortController`, or pass `signal: AbortSignal.timeout(5000)` for a time limit.
- Browsers block requests to another origin unless that server allows it with **CORS** headers.

### Timers

```js
const id = setInterval(() => console.log('tick'), 1000);
setTimeout(() => clearInterval(id), 3500); // prints tick 3 times, then stops
```

## Modules

A **module** is a file with its own scope. Its variables are private unless **exported**, and other files **import** what they need. Modules keep code organised, reusable and free of global-variable clashes.

### Named and default exports

```js
// math.js
export const PI = 3.14159;
export function area(r) {
  return PI * r * r;
}
export default function circumference(r) {
  return 2 * PI * r;
}
```

```js
// app.js
import circumference, { area, PI as pi } from './math.js';
import * as math from './math.js';

console.log(area(2).toFixed(2));          // 12.57
console.log(circumference(1).toFixed(2)); // 6.28
console.log(pi === math.PI);              // true
```

- A file can have many **named exports** but only one **default export**.
- Named imports use the exact name inside `{ }` (rename with `as`); a default import can take any name.

### Using modules

- In the browser: `<script type="module" src="app.js"></script>`. Module scripts are deferred automatically and run in **strict mode**.
- In Node.js: add `"type": "module"` to `package.json`, or use the `.mjs` extension.
- **Dynamic import** loads a module only when needed and returns a promise: `const { area } = await import('./math.js');`

### ES modules vs CommonJS

| | ES modules (ESM) | CommonJS (CJS) |
|---|---|---|
| Syntax | `import` / `export` | `require()` / `module.exports` |
| Loading | Static, analysed before running; async-friendly | Synchronous, at run time |
| Top-level await | Yes | No |
| Where | Browsers and modern Node.js | Older Node.js code and packages |

## Quick revision

- JavaScript is single-threaded; the event loop runs all microtasks, then one task, and repeats.
- Promise callbacks (microtasks) run before `setTimeout` callbacks (tasks).
- Nested callbacks lead to callback hell; promises flatten the chain with `then`/`catch`.
- A promise is pending, fulfilled or rejected; once settled it never changes.
- `Promise.all` fails fast; `allSettled` waits for all; `race` takes the first settled; `any` takes the first success.
- An `async` function always returns a promise; handle `await` errors with `try...catch`.
- `fetch` does not reject on 404/500; always check `res.ok`.
- ES modules use `import`/`export`; one default export and any number of named exports per file.

## Important exam questions

1. Differentiate synchronous and asynchronous programming in JavaScript.
2. Explain the event loop with the call stack, task queue and microtask queue. Predict the output of a program mixing `setTimeout` and promises.
3. What is callback hell? How do promises solve it?
4. Explain the states of a promise. Write a function that returns a promise and handle it with `then` and `catch`.
5. Compare `Promise.all`, `Promise.allSettled`, `Promise.race` and `Promise.any`.
6. Explain async/await with error handling. How can independent requests run in parallel?
7. Write code to fetch JSON data from an API and display it, handling HTTP and network errors.
8. What are ES modules? Differentiate named and default exports, and ES modules and CommonJS.
