---
title: JavaScript model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. List the primitive data types in JavaScript.
2. What is the output of `console.log(typeof null, typeof [])`? Explain.
3. Differentiate `==` and `===` with an example.
4. What is the temporal dead zone?
5. Define a closure.
6. Differentiate `map()` and `forEach()`.
7. What is event bubbling?
8. What does `event.preventDefault()` do? Give one use.
9. What are the three states of a promise?
10. Why must you check `response.ok` when using `fetch()`?

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Explain hoisting of `var`, `let`, `const` and function declarations with examples.
2. Explain arrow functions. How are they different from regular functions?
3. Explain destructuring, the spread operator and rest parameters with examples.
4. What is event delegation? Write code that uses it to handle clicks on items of a list.
5. Explain the event loop with the call stack, task queue and microtask queue. Predict and explain the output:

   ```js
   console.log('A');
   setTimeout(() => console.log('B'), 0);
   Promise.resolve().then(() => console.log('C'));
   console.log('D');
   ```

6. Compare `Promise.all`, `Promise.allSettled`, `Promise.race` and `Promise.any`.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. Explain global, function and block scope and the scope chain. What is a closure? Write a program that uses a closure to create a bank account with `deposit`, `withdraw` and `getBalance` functions, where the balance cannot be changed directly.
2. Explain the array methods `map`, `filter`, `reduce`, `find`, `some`, `every` and `sort` with examples. Write a program that takes an array of student objects and returns the names of students who scored above 60, sorted by marks in descending order.
3. What is the DOM? Explain how to select, create, modify and remove elements. Write a program for a to-do list where items are added from a form and deleted on click.
4. Explain callbacks, callback hell, promises and async/await. Convert a callback-based function that loads a user after a delay into a promise-based function, and use it with async/await and `try...catch`.
5. (a) Write code that fetches a list of users from an API, shows a loading message, displays each user's name and email in a list, and handles HTTP and network errors. (b) Explain ES modules with named and default exports.

## Answer hints for Section A

1. `string`, `number`, `bigint`, `boolean`, `undefined`, `null` and `symbol`; everything else is an object.
2. It prints `object object`: `typeof null` is a historical bug, and arrays are objects (use `Array.isArray()`).
3. `==` converts types before comparing, `===` compares type and value without conversion: `'5' == 5` is true, `'5' === 5` is false.
4. The part of a block before a `let` or `const` declaration line; accessing the variable there throws a `ReferenceError`.
5. A function together with the variables of the scope where it was created; it keeps access to them even after the outer function returns.
6. `map()` returns a new array of transformed values; `forEach()` only runs a function for each item and returns `undefined`.
7. An event on an element travels up through its ancestors, running their listeners too; `stopPropagation()` stops it.
8. It stops the browser's default action, for example the page reload when a form is submitted.
9. Pending, fulfilled and rejected; fulfilled and rejected promises are called settled.
10. `fetch()` does not reject for HTTP errors such as 404 or 500; it rejects only on network failure, so check `ok` (true for 200–299).
