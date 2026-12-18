---
title: JavaScript Unit 2: Objects, Arrays, ES6+ Features, the DOM and Events
type: notes
description: Objects and classes, array methods (map, filter, reduce), destructuring and spread, the DOM, event handling, bubbling and event delegation.
---
Real programs work with collections of data, such as a list of students or a shopping cart, and real web pages react to clicks and key presses. This unit covers **objects** and **arrays**, the most useful **ES6+** features, and how JavaScript reads and changes a web page through the **DOM** and **events**.

## Objects

An **object** is a collection of **key–value pairs** (properties). Values can be any type, including functions, which are then called **methods**.

```js
const student = {
  name: 'Priya',
  course: 'MCA',
  marks: { dbms: 81, web: 92 },
  greet() {
    return `Hi, I am ${this.name}`;
  },
};

console.log(student.name);          // dot notation
console.log(student['course']);     // bracket notation (for dynamic keys)
student.city = 'Jaipur';            // add a property
delete student.course;              // remove a property
console.log(student.greet());
console.log(Object.keys(student));
console.log('city' in student, Object.hasOwn(student, 'course'));
```

```text
Priya
MCA
Hi, I am Priya
[ 'name', 'marks', 'greet', 'city' ]
true false
```

### Looping over an object

```js
const prices = { pen: 10, notebook: 45, bag: 700 };
for (const [item, price] of Object.entries(prices)) {
  console.log(`${item}: Rs ${price}`);
}
```

`Object.keys()`, `Object.values()` and `Object.entries()` return arrays of keys, values and `[key, value]` pairs.

### Copying objects

Assigning an object copies the **reference**, not the data. To copy:

```js
const original = { name: 'Aman', address: { city: 'Lucknow' } };

const shallow = { ...original };          // spread: shallow copy
shallow.address.city = 'Kanpur';
console.log(original.address.city);       // Kanpur: nested object is shared!

const deep = structuredClone(original);   // deep copy
deep.address.city = 'Agra';
console.log(original.address.city);       // Kanpur: unchanged
```

## Classes

ES6 **classes** are a cleaner syntax over JavaScript's **prototype**-based inheritance.

```js
class Account {
  #balance = 0;                    // private field (cannot be read outside)

  constructor(owner) {
    this.owner = owner;
  }
  deposit(amount) {
    if (amount <= 0) throw new Error('Invalid amount');
    this.#balance += amount;
    return this.#balance;
  }
  get balance() {
    return this.#balance;
  }
}

class SavingsAccount extends Account {
  constructor(owner, rate) {
    super(owner);                  // call the parent constructor first
    this.rate = rate;
  }
}

const acc = new SavingsAccount('Neha', 0.04);
acc.deposit(5000);
console.log(acc.owner, acc.balance); // Neha 5000
```

**How it works underneath**: every object has a hidden link to another object called its **prototype**. When you read a property that the object does not have, JavaScript looks it up on the prototype, then on the prototype's prototype, and so on. This is the **prototype chain**. Methods written in a class are stored once on `Account.prototype` and shared by all instances, which saves memory. `extends` simply links `SavingsAccount.prototype` to `Account.prototype`.

## JSON

**JSON (JavaScript Object Notation)** is a text format for exchanging data between a browser and a server. It looks like a JavaScript object, but keys must be in double quotes, and functions, `undefined` and comments are not allowed.

```js
const book = { title: 'Web Basics', price: 350, tags: ['html', 'css'] };

const text = JSON.stringify(book);      // object -> JSON string
console.log(text);

const back = JSON.parse(text);          // JSON string -> object
console.log(back.tags[0]);
```

```text
{"title":"Web Basics","price":350,"tags":["html","css"]}
html
```

`JSON.parse()` throws a `SyntaxError` for invalid JSON, so wrap it in `try...catch` when the text comes from outside.

## Arrays

An **array** is an ordered list. It is a special object with numeric indexes starting at 0 and a `length` property.

### Basic methods

| Method | What it does | Changes the original? |
|---|---|---|
| `push(x)` / `pop()` | Add / remove at the end | Yes |
| `unshift(x)` / `shift()` | Add / remove at the start | Yes |
| `splice(start, count, ...items)` | Remove or insert anywhere | Yes |
| `slice(start, end)` | Copy a part (end not included) | No |
| `concat(arr)` | Join arrays | No |
| `includes(x)` / `indexOf(x)` | Search for a value | No |
| `find(fn)` / `findIndex(fn)` | First item / index matching a test | No |
| `join(sep)` | Turn into a string | No |
| `sort(fn)` / `reverse()` | Sort / reverse in place | Yes |

### map, filter and reduce

These three **higher-order** methods return new values and do not change the original array.

```js
const students = [
  { name: 'Asha', marks: 82 },
  { name: 'Ravi', marks: 35 },
  { name: 'Meena', marks: 67 },
];

const names = students.map((s) => s.name);
const passed = students.filter((s) => s.marks >= 40);
const total = students.reduce((sum, s) => sum + s.marks, 0);

console.log(names);
console.log(passed.length);
console.log(total, (total / students.length).toFixed(1));
console.log(students.some((s) => s.marks < 40), students.every((s) => s.marks > 30));
```

```text
[ 'Asha', 'Ravi', 'Meena' ]
2
184 61.3
true true
```

- `map` transforms each item into a new array of the **same length**.
- `filter` keeps items that pass a test.
- `reduce` combines all items into **one value** using an accumulator.
- `forEach` just runs a function for each item and returns `undefined`.

### Sorting trap

```js
console.log([10, 1, 25, 2].sort());                // [ 1, 10, 2, 25 ]
console.log([10, 1, 25, 2].sort((a, b) => a - b)); // [ 1, 2, 10, 25 ]
```

By default `sort()` compares items as **strings**. Pass a compare function for numbers. To sort without changing the original, use `toSorted()` (ES2023).

## ES6+ features

| Feature | Example |
|---|---|
| Template literals | `` `Total: ${price * qty}` `` |
| Destructuring | `const { name, marks } = student;` |
| Spread | `const all = [...a, ...b];` |
| Rest | `const [first, ...others] = list;` |
| Default parameters | `function f(x = 1) {}` |
| Shorthand properties | `const obj = { name, age };` |
| Optional chaining / nullish | `user?.address?.city ?? 'N/A'` |
| `Array.prototype.at()` | `arr.at(-1)` gives the last item |
| Modules | `import` / `export` (see Unit 3) |

### Destructuring and spread in practice

```js
const user = { id: 7, name: 'Kiran', role: 'admin', city: 'Chennai' };

const { name, role: userRole, age = 18 } = user;   // rename and default
console.log(name, userRole, age);                  // Kiran admin 18

const { id, ...rest } = user;                      // rest of the properties
console.log(rest);                                 // { name: 'Kiran', role: 'admin', city: 'Chennai' }

const [first, , third] = ['a', 'b', 'c'];          // skip an item
console.log(first, third);                         // a c

const updated = { ...user, city: 'Mumbai' };       // copy and override
console.log(updated.city, user.city);              // Mumbai Chennai

let x = 1, y = 2;
[x, y] = [y, x];                                   // swap
console.log(x, y);                                 // 2 1
```

## The DOM

The **DOM (Document Object Model)** is a tree of objects that the browser builds from the HTML. Each tag becomes an **element node**; text inside becomes a **text node**. JavaScript reads and changes the page by working with this tree, and the browser updates the screen.

```text
document
 └── html
      ├── head
      │    └── title
      └── body
           ├── h1
           └── ul
                ├── li
                └── li
```

### Selecting elements

```js
const title = document.getElementById('title');
const firstCard = document.querySelector('.card');      // first match (CSS selector)
const allCards = document.querySelectorAll('.card');    // static NodeList of all matches
allCards.forEach((card) => console.log(card.textContent));
```

### Changing elements

```js
title.textContent = 'Welcome back!';        // safe: treated as plain text
title.classList.add('highlight');           // also remove(), toggle(), contains()
title.style.color = 'darkgreen';            // inline style (prefer classes)
title.setAttribute('data-id', '42');

const li = document.createElement('li');    // create
li.textContent = 'New task';
document.querySelector('#tasks').append(li); // insert
li.remove();                                 // delete
```

**textContent vs innerHTML**: `innerHTML` parses the string as HTML. Never put user input into `innerHTML`, because a value like `<img src=x onerror="...">` would run attacker code. This attack is called **XSS (cross-site scripting)**. Use `textContent` for text.

## Events

An **event** is something that happens on the page: a click, a key press, a form submission, the page finishing loading. You respond by attaching an **event listener**.

```js
const button = document.querySelector('#saveBtn');
button.addEventListener('click', (event) => {
  console.log('Clicked', event.target);
});
```

Common events: `click`, `dblclick`, `input`, `change`, `submit`, `keydown`, `mouseover`, `focus`, `blur`, `scroll` and `DOMContentLoaded`.

The **event object** has useful members: `event.target` (the element that triggered the event), `event.currentTarget` (the element the listener is on), `event.key` (for keyboard events) and `event.preventDefault()`.

### Handling a form

```js
const form = document.querySelector('#taskForm');
const input = document.querySelector('#taskInput');
const list = document.querySelector('#tasks');

form.addEventListener('submit', (event) => {
  event.preventDefault();               // stop the page from reloading
  const text = input.value.trim();
  if (!text) return;
  const li = document.createElement('li');
  li.textContent = text;
  list.append(li);
  input.value = '';
});
```

### Bubbling, capturing and delegation

When you click an element, the event travels in three phases: **capturing** (from `window` down to the target), **target**, and **bubbling** (from the target back up to `window`). Listeners run in the bubbling phase by default; pass `{ capture: true }` to listen during capturing. `event.stopPropagation()` stops the event from travelling further.

**Event delegation** uses bubbling: instead of adding a listener to every item, add one listener to the parent and check `event.target`. It uses less memory and works for items added later.

```js
list.addEventListener('click', (event) => {
  if (event.target.matches('li')) {
    event.target.classList.toggle('done');
  }
});
```

## Quick revision

- Objects store key–value pairs; use dot notation, or brackets for dynamic keys.
- Spread makes a shallow copy; `structuredClone()` makes a deep copy.
- Classes use `constructor`, `extends`, `super` and `#private` fields over prototypes.
- `map` (same length), `filter` (subset), `reduce` (single value) do not change the original.
- Default `sort()` compares strings; use `(a, b) => a - b` for numbers.
- The DOM is a tree of nodes; select with `querySelector`, change with `textContent` and `classList`.
- Use `textContent`, not `innerHTML`, for user input to avoid XSS.
- Events bubble up; event delegation puts one listener on a parent.

## Important exam questions

1. How do you create, access, add and delete object properties? Explain with an example.
2. Differentiate a shallow copy and a deep copy of an object.
3. Explain `map()`, `filter()` and `reduce()` with one example each.
4. Differentiate `slice()` and `splice()`.
5. Explain destructuring, spread and rest operators with examples.
6. What is the DOM? Explain methods to select and modify elements.
7. Explain event bubbling and capturing. What is event delegation and why is it useful?
8. Write JavaScript code for a to-do list that adds items from a form and marks them done on click.
