---
title: JavaScript Unit 1: Basics, Types, Functions, Scope and Closures
type: notes
description: JavaScript variables, data types, type coercion, operators, control flow, functions, hoisting, scope and closures with runnable examples.
---
**JavaScript (JS)** is the programming language of the web. It makes pages interactive in the browser and, through Node.js, also runs servers and tools. This unit covers the core language: variables, data types, operators, functions, scope and closures, which together form the base for everything in React and Node.js.

## Getting started

JavaScript is **dynamically typed** (a variable can hold any type), **interpreted with just-in-time compilation** by engines such as V8, and **single-threaded** (one call stack). The official standard is called **ECMAScript**; ES6 (2015) added most of the modern syntax, and a new edition comes out every year.

In a web page, add a script just before `</body>` or use `defer` in the `<head>`:

```html
<script src="app.js" defer></script>
```

Run a file outside the browser with Node.js:

```bash
node app.js
```

## Variables

```js
const name = 'Asha';   // cannot be re-assigned
let marks = 78;        // can be re-assigned
marks = 82;
```

Use `const` by default, `let` when the value must change, and avoid the older `var`, which is function-scoped and causes confusing bugs.

## Data types

JavaScript has seven **primitive** types and one non-primitive type, **object**.

| Type | Example | `typeof` result |
|---|---|---|
| String | `'hello'`, `` `hi ${name}` `` | `"string"` |
| Number | `42`, `3.14`, `NaN`, `Infinity` | `"number"` |
| BigInt | `9007199254740993n` | `"bigint"` |
| Boolean | `true`, `false` | `"boolean"` |
| Undefined | a declared variable with no value | `"undefined"` |
| Null | `null` (intentional "no value") | `"object"` (a famous old bug) |
| Symbol | `Symbol('id')` | `"symbol"` |
| Object | `{}`, `[]`, functions, dates | `"object"` (functions give `"function"`) |

Primitives are **immutable** and copied **by value**. Objects are copied **by reference**: two variables can point to the same object.

```js
let a = 10;
let b = a;
b = 20;
console.log(a); // 10

const p = { city: 'Pune' };
const q = p;
q.city = 'Delhi';
console.log(p.city); // Delhi
```

To check for an array, use `Array.isArray(value)`, because `typeof []` is `"object"`.

### Useful string and number methods

| Method | Example | Result |
|---|---|---|
| `length` | `'hello'.length` | `5` |
| `toUpperCase()` | `'bca'.toUpperCase()` | `'BCA'` |
| `trim()` | `'  hi  '.trim()` | `'hi'` |
| `includes()` | `'javascript'.includes('script')` | `true` |
| `slice()` | `'javascript'.slice(0, 4)` | `'java'` |
| `split()` | `'a,b,c'.split(',')` | `['a', 'b', 'c']` |
| `Number()` | `Number('42')` | `42` (`NaN` if invalid) |
| `parseInt()` | `parseInt('42px')` | `42` |
| `toFixed()` | `(3.14159).toFixed(2)` | `'3.14'` (a string) |

Strings are immutable, so these methods return new strings instead of changing the original. To check for `NaN`, use `Number.isNaN(value)`, because `NaN === NaN` is `false`.

## Type coercion and equality

JavaScript converts types automatically in some operations. This is called **type coercion**.

```js
console.log('5' + 2);   // "52"  (+ with a string joins strings)
console.log('5' - 2);   // 3     (- converts to numbers)
console.log('5' * '2'); // 10
console.log(true + 1);  // 2
console.log(0.1 + 0.2); // 0.30000000000000004 (floating-point rounding)
```

- `==` (**loose equality**) converts types before comparing: `'5' == 5` is `true`, `null == undefined` is `true`.
- `===` (**strict equality**) compares value and type with no conversion: `'5' === 5` is `false`.

Always use `===` and `!==` unless you have a specific reason.

### Truthy and falsy

In a condition, every value becomes `true` or `false`. There are only a few **falsy** values: `false`, `0`, `-0`, `0n`, `''` (empty string), `null`, `undefined` and `NaN`. Everything else is **truthy**, including `'0'`, `'false'`, `[]` and `{}`.

## Operators worth knowing

```js
const user = { profile: null };

// Optional chaining: stop and return undefined if something is null/undefined
console.log(user.profile?.email);   // undefined (no error)

// Nullish coalescing: use the right side only for null or undefined
const count = 0;
console.log(count ?? 10);           // 0
console.log(count || 10);           // 10, because 0 is falsy

// Ternary operator
const result = 45 >= 40 ? 'Pass' : 'Fail';
console.log(result);                // Pass
```

Also know the arithmetic (`+ - * / % **`), comparison (`< > <= >=`) and logical (`&& || !`) operators. `&&` and `||` return one of their operands, not always a boolean.

## Control flow

```js
const marks = [72, 35, 90];

for (const m of marks) {           // for...of loops over values
  if (m >= 75) console.log(m, 'Distinction');
  else if (m >= 40) console.log(m, 'Pass');
  else console.log(m, 'Fail');
}

const student = { name: 'Ravi', course: 'BCA' };
for (const key in student) {       // for...in loops over object keys
  console.log(key, student[key]);
}
```

```text
72 Pass
35 Fail
90 Distinction
name Ravi
course BCA
```

`switch`, `while`, `do...while`, `break` and `continue` work as in C and Java.

## Functions

A **function** is a reusable block of code. JavaScript functions are **first-class values**: they can be stored in variables, passed as arguments and returned from other functions.

```js
// 1. Function declaration
function add(a, b) {
  return a + b;
}

// 2. Function expression
const subtract = function (a, b) {
  return a - b;
};

// 3. Arrow function (implicit return for a single expression)
const multiply = (a, b) => a * b;

// Default and rest parameters
function greet(name = 'Guest') {
  return `Hello, ${name}`;
}
function sum(...nums) {
  return nums.reduce((total, n) => total + n, 0);
}

console.log(add(2, 3), subtract(9, 4), multiply(3, 4)); // 5 5 12
console.log(greet());                                    // Hello, Guest
console.log(sum(1, 2, 3, 4));                            // 10
```

### Higher-order functions and callbacks

A **higher-order function** takes a function as an argument or returns one. The function passed in is called a **callback**.

```js
function calculate(a, b, operation) {
  return operation(a, b);
}
console.log(calculate(10, 5, (x, y) => x - y)); // 5
```

Array methods such as `map`, `filter` and `reduce` are higher-order functions.

### Arrow functions vs regular functions

| | Regular function | Arrow function |
|---|---|---|
| Own `this` | Yes, depends on how it is called | No, uses `this` from the surrounding code |
| `arguments` object | Yes | No (use rest parameters) |
| Can be used with `new` | Yes | No |
| Best for | Object methods, constructors | Callbacks, short functions |

## Hoisting

Before running code, the engine sets up all declarations in a scope. This is called **hoisting**.

```js
console.log(square(4));  // 16: function declarations are fully hoisted
function square(n) { return n * n; }

console.log(x);          // undefined: var is hoisted and set to undefined
var x = 5;

// console.log(y);       // ReferenceError: cannot access 'y' before initialization
let y = 7;
```

`let` and `const` are hoisted too, but they stay in the **temporal dead zone (TDZ)** until their line runs. Function expressions and arrow functions follow the rules of the variable that holds them.

## Scope

**Scope** decides where a variable can be used.

- **Global scope**: declared outside all functions and blocks; visible everywhere.
- **Function scope**: declared inside a function; visible only inside it.
- **Block scope**: `let` and `const` declared inside `{ }` (an `if`, a loop) are visible only inside that block. `var` ignores block scope.

JavaScript uses **lexical (static) scope**: a function can access variables from the place where it is *written*, not where it is called. When a variable is not found in the current scope, the engine looks outward, one level at a time, until the global scope. This is the **scope chain**.

```js
const college = 'XYZ College';
function outer() {
  const dept = 'CSE';
  function inner() {
    console.log(college, dept); // found through the scope chain
  }
  inner();
}
outer(); // XYZ College CSE
```

## Closures

A **closure** is a function together with the variables of the scope in which it was created. The inner function keeps access to those variables even after the outer function has finished running.

```js
function createCounter() {
  let count = 0;               // private: no outside code can touch it
  return {
    increment: () => ++count,
    getCount: () => count,
  };
}

const counter = createCounter();
counter.increment();
counter.increment();
console.log(counter.getCount()); // 2
console.log(counter.count);      // undefined
```

### Uses of closures

- **Data privacy**: hide variables, as in the counter above.
- **Function factories**: create customised functions.
- **Callbacks and event handlers** that remember values, such as in `setTimeout` or a click listener.

```js
function multiplier(factor) {
  return (n) => n * factor;
}
const double = multiplier(2);
const triple = multiplier(3);
console.log(double(5), triple(5)); // 10 15
```

### The classic loop question

```js
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log('var', i), 0);
}
for (let j = 1; j <= 3; j++) {
  setTimeout(() => console.log('let', j), 0);
}
```

```text
var 4
var 4
var 4
let 1
let 2
let 3
```

With `var` there is one shared `i`, and the loop has finished (i is 4) before the callbacks run. With `let`, every iteration gets a **new binding**, so each closure remembers its own value.

## Quick revision

- Seven primitives (string, number, bigint, boolean, undefined, null, symbol) plus object.
- `typeof null` is `"object"`; use `Array.isArray()` to detect arrays.
- Use `===`; falsy values are `false, 0, -0, 0n, '', null, undefined, NaN`.
- `??` replaces only `null`/`undefined`; `||` replaces any falsy value.
- Function declarations are fully hoisted; `let`/`const` sit in the TDZ until declared.
- `let`/`const` are block-scoped; `var` is function-scoped.
- Arrow functions have no own `this` or `arguments`.
- A closure is a function that remembers variables from the scope where it was created.

## Important exam questions

1. List the data types in JavaScript. What is the difference between primitive and reference types?
2. Explain type coercion. Differentiate `==` and `===` with examples.
3. What are truthy and falsy values? List all falsy values.
4. Explain the different ways to define a function in JavaScript. Compare arrow functions with regular functions.
5. What is hoisting? Explain the temporal dead zone.
6. Explain global, function and block scope with the scope chain.
7. What is a closure? Write a program to create a private counter using a closure.
8. Predict and explain the output of a `for` loop using `setTimeout` with `var` and with `let`.
