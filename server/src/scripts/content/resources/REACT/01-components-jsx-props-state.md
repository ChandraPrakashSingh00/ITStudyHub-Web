---
title: React.js Unit 1: Components, JSX, Props, State, Events and Lists
type: notes
description: What React is, setting up with Vite, JSX rules, function components, props, state with useState, event handling, conditional rendering, lists and keys.
---
**React** is a JavaScript library for building user interfaces out of small, reusable pieces called **components**. Instead of changing the DOM by hand, you describe what the screen should look like for the current data, and React updates the page when that data changes. This unit covers the building blocks: JSX, components, props, state, events, conditional rendering and lists.

## Why React?

- **Component-based**: the UI is split into independent pieces (`Navbar`, `ProductCard`, `Footer`) that can be reused and tested separately.
- **Declarative**: you write *what* the UI should be for a given state; React works out *how* to update the DOM.
- **Efficient updates**: React compares the new UI description with the previous one and changes only what is different in the real DOM (reconciliation using a virtual DOM).
- **One-way data flow**: data moves from parent to child through props, which makes apps easier to reason about.
- A large ecosystem: React Router, data-fetching libraries, React Native for mobile apps.

React is a **library** focused on the view layer, not a full framework. For routing and data fetching you add other libraries or use a framework built on React.

## Setting up a project with Vite

```bash
npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev
```

The dev server prints a local URL (usually `http://localhost:5173`). The entry file `src/main.jsx` mounts the root component into `<div id="root">` in `index.html`:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

**StrictMode** runs extra checks in development only (for example, it renders components twice to reveal impure code). It does nothing in the production build.

## JSX

**JSX** is a syntax extension that lets you write HTML-like markup inside JavaScript. The build tool compiles it into ordinary JavaScript function calls that create React elements.

```jsx
function Profile() {
  const name = 'Asha';
  const avatar = '/images/asha.png';
  return (
    <div className="profile">
      <img src={avatar} alt={`Photo of ${name}`} />
      <h2>Hello, {name.toUpperCase()}</h2>
      <p style={{ color: 'gray', fontSize: '14px' }}>Joined in {2024 + 1}</p>
      <label htmlFor="bio">Bio</label>
      <textarea id="bio" />
    </div>
  );
}
```

### JSX rules

1. **Return one root element.** Wrap siblings in a `<div>` or an empty **fragment** `<>...</>`.
2. **Close every tag**, including self-closing ones: `<img />`, `<br />`, `<input />`.
3. Use **camelCase** attribute names: `className` (not `class`), `htmlFor` (not `for`), `onClick`, `tabIndex`.
4. Curly braces `{ }` hold any JavaScript **expression** (a value, a function call, a ternary). Statements such as `if` or `for` cannot go inside braces.
5. `style` takes an **object**, hence the double braces: `style={{ marginTop: 8 }}`.
6. JSX escapes values automatically, so text from users cannot inject HTML. This protects against XSS.

## Components

A **component** is a JavaScript function that returns JSX. Its name must start with a **capital letter**, so React can tell it apart from HTML tags.

```jsx
// src/components/Greeting.jsx
export default function Greeting() {
  return <h1>Welcome to ITStudyHub</h1>;
}
```

```jsx
// src/App.jsx
import Greeting from './components/Greeting.jsx';

export default function App() {
  return (
    <main>
      <Greeting />
      <Greeting />
    </main>
  );
}
```

Components must be **pure** while rendering: given the same props and state, they return the same JSX and do not change outside variables.

## Props

**Props** (properties) are inputs passed from a parent component to a child, like arguments to a function. They are **read-only**: a child must never change its props.

```jsx
function CourseCard({ title, duration, seats = 60 }) {
  return (
    <article className="card">
      <h3>{title}</h3>
      <p>{duration} years, {seats} seats</p>
    </article>
  );
}

export default function Courses() {
  return (
    <section>
      <CourseCard title="BCA" duration={3} />
      <CourseCard title="MCA" duration={2} seats={120} />
    </section>
  );
}
```

- Strings can be passed in quotes; every other value goes in braces: `duration={3}`, `isActive={true}`, `onSave={handleSave}`.
- Destructuring in the parameter list (`{ title, duration }`) is the usual style; `seats = 60` gives a **default value**.

### The children prop

Whatever you place between a component's opening and closing tags arrives as `children`. This is useful for wrappers such as cards, modals and layouts.

```jsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

<Card>
  <h3>DBMS</h3>
  <p>Normalization notes</p>
</Card>
```

## State

**State** is data that belongs to a component and can change over time, such as a counter value, form input or whether a menu is open. When state changes, React **re-renders** that component and its children. Add state with the **`useState`** hook.

```jsx
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0); // [current value, setter]

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

A normal variable would not work: it resets on every render, and changing it does not tell React to re-render.

### State is a snapshot

```jsx
function addThree() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1); // count only goes up by 1!
}

function addThreeCorrectly() {
  setCount((c) => c + 1);
  setCount((c) => c + 1);
  setCount((c) => c + 1); // goes up by 3
}
```

Inside one render, `count` is a fixed value. Setting state schedules a re-render; it does not change the variable immediately. When the new value depends on the old one, pass an **updater function**.

### Updating objects and arrays

Never mutate state directly. Create a **new** object or array:

```jsx
const [user, setUser] = useState({ name: 'Ravi', city: 'Pune' });
const [items, setItems] = useState(['Pen']);

// Inside event handlers:
setUser({ ...user, city: 'Nagpur' });              // update one field
setItems([...items, 'Book']);                       // add
setItems(items.filter((item) => item !== 'Pen'));   // remove

// Wrong: user.city = 'Nagpur'; items.push('Book');  (React will not re-render)
```

### Props vs state

| | Props | State |
|---|---|---|
| Comes from | Parent component | The component itself |
| Can the component change it? | No (read-only) | Yes, with the setter |
| Changing it causes re-render | Yes, when the parent passes new props | Yes |
| Purpose | Configure a component | Remember changing data |

### Lifting state up

When two sibling components need the same data, move the state to their **closest common parent** and pass it down as props, along with functions to change it. This keeps one **single source of truth**.

## Handling events

```jsx
function LikeButton() {
  const [liked, setLiked] = useState(false);

  function handleClick(event) {
    console.log('Clicked on', event.target.tagName);
    setLiked(!liked);
  }

  return <button onClick={handleClick}>{liked ? 'Liked' : 'Like'}</button>;
}
```

- Event names are camelCase: `onClick`, `onChange`, `onSubmit`, `onKeyDown`.
- Pass the function, do not call it: `onClick={handleClick}` is correct; `onClick={handleClick()}` runs it during render.
- To pass an argument, wrap it: `onClick={() => removeItem(id)}`.
- React gives handlers a **synthetic event** object that works the same in every browser; `event.preventDefault()` works as usual.

## Conditional rendering

```jsx
function Status({ isLoggedIn, unread }) {
  if (!isLoggedIn) return <p>Please log in.</p>;   // early return

  return (
    <div>
      <p>{unread > 0 ? `${unread} new messages` : 'No new messages'}</p>
      {unread > 0 && <span className="badge">{unread}</span>}
    </div>
  );
}
```

Be careful with `&&`: `{count && <Badge />}` shows **0** on the screen when `count` is 0. Use `{count > 0 && <Badge />}` instead. Returning `null` renders nothing.

## Rendering lists and keys

Use `map()` to turn an array of data into an array of elements. Each item needs a **`key`** prop that is unique among its siblings.

```jsx
const subjects = [
  { id: 'web', name: 'Web Development' },
  { id: 'js', name: 'JavaScript' },
  { id: 'react', name: 'React.js' },
];

function SubjectList() {
  return (
    <ul>
      {subjects.map((s) => (
        <li key={s.id}>{s.name}</li>
      ))}
    </ul>
  );
}
```

**Why keys matter**: keys let React match each item between renders, so it can tell which items were added, removed or moved. Use a stable ID from your data. Avoid the array **index** as a key when items can be reordered, inserted or deleted, because the wrong component may keep the wrong state (for example, an input showing text from a deleted row).

## Function vs class components

Older React code uses **class components** (`class App extends React.Component` with `this.state` and lifecycle methods such as `componentDidMount`). Since hooks arrived in React 16.8, **function components** with hooks are the standard: they need less code, have no `this` confusion, and logic can be reused through custom hooks. You only need to read class components when maintaining old projects.

## Quick revision

- React builds UIs from components; it is declarative and uses one-way data flow.
- JSX: one root element, close all tags, `className`, `htmlFor`, `{expressions}`, style objects.
- Component names start with a capital letter and must render purely.
- Props are read-only inputs from the parent; `children` holds nested content.
- `useState` returns `[value, setter]`; setting state triggers a re-render.
- Use updater functions (`setCount(c => c + 1)`) and never mutate objects or arrays in state.
- Pass handlers, do not call them: `onClick={handleClick}`.
- Lists need stable, unique keys; avoid indexes when the list can change.

## Important exam questions

1. What is React? Explain its main features and why it is called declarative.
2. What is JSX? List the rules for writing JSX with examples.
3. Explain props in React with an example. What is the `children` prop?
4. What is state? Explain the `useState` hook with a counter example.
5. Differentiate props and state.
6. Why should state not be mutated directly? Show how to update an object and an array in state.
7. Explain conditional rendering techniques in React.
8. Why are keys needed when rendering lists? Why is the index a poor key?
