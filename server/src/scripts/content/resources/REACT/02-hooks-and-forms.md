---
title: React.js Unit 2: Hooks (useState, useEffect, useRef, useMemo) and Forms
type: notes
description: Rules of hooks, useState patterns, useEffect with dependencies and cleanup, useRef, useMemo and useCallback, custom hooks, and controlled and uncontrolled forms.
---
**Hooks** are special functions that let function components remember data, run side effects and reuse logic. They replaced class components as the standard way to write React. This unit explains the most important built-in hooks, shows how to write your own **custom hooks**, and covers how to build and validate **forms**.

## What are hooks?

A hook is a function whose name starts with `use` and that "hooks into" React features from a function component.

| Hook | Purpose |
|---|---|
| `useState` | Store a value that triggers a re-render when it changes |
| `useEffect` | Run side effects (timers, subscriptions, fetching) after render |
| `useRef` | Keep a mutable value or a reference to a DOM element without re-rendering |
| `useMemo` | Cache the result of an expensive calculation |
| `useCallback` | Cache a function definition between renders |
| `useContext` | Read shared data from a context (Unit 3) |
| `useReducer` | Manage complex state with a reducer function `(state, action) => newState` |
| `useActionState` | Handle form actions with pending and result state (React 19) |

### Rules of hooks

1. **Call hooks only at the top level** of a component or custom hook. Never inside loops, conditions, nested functions or after an early `return`.
2. **Call hooks only from React function components or custom hooks**, not from regular JavaScript functions.

React identifies each hook by the **order** in which it is called. If a hook is skipped in one render because of an `if`, every later hook gets the wrong data. The ESLint plugin `eslint-plugin-react-hooks` (included in the Vite React template) catches these mistakes.

## useState in more depth

```jsx
// Lazy initial state: the function runs only on the first render
const [todos, setTodos] = useState(() => {
  const saved = localStorage.getItem('todos');
  return saved ? JSON.parse(saved) : [];
});

// Updating an item inside an array of objects
function toggle(id) {
  setTodos((prev) =>
    prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
  );
}
```

- Keep state **minimal**. If a value can be calculated from props or other state (such as `todos.length` or a filtered list), calculate it during render instead of storing it.
- Several `setState` calls inside one event handler are **batched** into a single re-render.

## useEffect

**Side effects** are things that reach outside React's rendering: timers, subscriptions, manual DOM changes, network requests, `localStorage`. `useEffect` runs them **after** React has updated the screen.

```jsx
useEffect(() => {
  // effect code
  return () => {
    // optional cleanup code
  };
}, [dependencies]);
```

### The dependency array

| Dependency array | When the effect runs |
|---|---|
| Not given | After **every** render |
| `[]` (empty) | Once, after the first render (mount) |
| `[a, b]` | After the first render and whenever `a` or `b` changes |

Include **every** prop, state value or function from the component that the effect uses. Leaving one out causes bugs with stale (old) values.

### Example: page title and a timer with cleanup

```jsx
import { useEffect, useState } from 'react';

export default function StudyTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    document.title = `Studied ${seconds}s`;
  }, [seconds]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id); // cleanup
  }, [running]);

  return (
    <div>
      <p>{seconds} seconds</p>
      <button onClick={() => setRunning(!running)}>
        {running ? 'Pause' : 'Start'}
      </button>
    </div>
  );
}
```

The **cleanup function** runs before the effect runs again and when the component is removed (unmounted). Use it to clear timers, remove event listeners, close connections and cancel requests. Without it, the interval above would keep running after the component disappears.

### Notes on useEffect

- In development, **StrictMode** mounts, unmounts and re-mounts every component once, so effects run, clean up and run again. This is intentional: it exposes missing cleanup. It does not happen in production.
- **You might not need an effect.** Do not use an effect to compute values from state (calculate them during render), and put logic caused by a user action (such as submitting a form) inside the event handler.
- The effect function itself cannot be `async`, because it must return nothing or a cleanup function. Define an async function inside and call it (see Unit 3).

## useRef

`useRef(initialValue)` returns an object `{ current: initialValue }` that stays the same across renders. Changing `ref.current` does **not** cause a re-render.

### 1. Accessing a DOM element

```jsx
import { useRef } from 'react';

export default function SearchBox() {
  const inputRef = useRef(null);

  return (
    <div>
      <input ref={inputRef} placeholder="Search notes" />
      <button onClick={() => inputRef.current.focus()}>Focus</button>
    </div>
  );
}
```

### 2. Remembering a value without re-rendering

Store things such as an interval ID, the previous value of a prop, or a count of renders. Do not read or write `ref.current` during rendering; use it in event handlers and effects.

In React 19, function components can receive `ref` as a normal prop, so `forwardRef` is no longer needed in new code.

### useState vs useRef

| | useState | useRef |
|---|---|---|
| Change causes re-render | Yes | No |
| Value available | As a snapshot in each render | Always the latest, through `.current` |
| Typical use | Data shown on screen | DOM nodes, timer IDs, values not shown on screen |

## useMemo, useCallback and memo

These are **performance** tools. Use them when you have measured or can clearly see a slow part, not everywhere.

```jsx
import { useMemo, useState } from 'react';

export default function StudentTable({ students }) {
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(false);

  const filtered = useMemo(
    () => students.filter((s) => s.name.toLowerCase().includes(query.toLowerCase())),
    [students, query] // recalculate only when these change
  );

  return (
    <div className={dark ? 'dark' : ''}>
      <button onClick={() => setDark(!dark)}>Toggle theme</button>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <p>{filtered.length} students found</p>
    </div>
  );
}
```

Toggling the theme re-renders the component, but the filtering is skipped because `students` and `query` did not change.

- `useMemo(fn, deps)` caches a **value**.
- `useCallback(fn, deps)` caches a **function**. It is useful when passing a callback to a child wrapped in `memo`.
- `memo(Component)` skips re-rendering a component when its props have not changed.

Projects that use the **React Compiler** get much of this memoisation automatically.

## Custom hooks

A **custom hook** is your own function whose name starts with `use` and which calls other hooks. It lets several components share **stateful logic** (each component still gets its own separate state).

```jsx
// src/hooks/useLocalStorage.js
import { useEffect, useState } from 'react';

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
```

```jsx
import { useLocalStorage } from '../hooks/useLocalStorage.js';

function Settings() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Theme: {theme}
    </button>
  );
}
```

Other common custom hooks: `useFetch`, `useWindowWidth`, `useDebounce`, `useAuth`.

## Forms in React

### Controlled components

In a **controlled** input, React state is the single source of truth: the input shows `value` from state and every keystroke updates state through `onChange`.

```jsx
import { useState } from 'react';

export default function SignupForm() {
  const [form, setForm] = useState({ name: '', email: '', course: 'bca', agree: false });
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleSubmit(e) {
    e.preventDefault(); // stop the full page reload
    if (form.name.trim().length < 3) {
      setError('Name must have at least 3 characters');
      return;
    }
    setError('');
    console.log('Submitting', form); // send to the API here
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Name <input name="name" value={form.name} onChange={handleChange} /></label>
      <label>Email <input name="email" type="email" value={form.email} onChange={handleChange} /></label>
      <label>
        Course
        <select name="course" value={form.course} onChange={handleChange}>
          <option value="bca">BCA</option>
          <option value="mca">MCA</option>
        </select>
      </label>
      <label>
        <input name="agree" type="checkbox" checked={form.agree} onChange={handleChange} />
        I agree
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={!form.agree}>Sign up</button>
    </form>
  );
}
```

Key points: one `handleChange` serves all fields using the `name` attribute and a **computed property** `[name]`; checkboxes use `checked`, not `value`; `<textarea>` and `<select>` also take `value`.

### Uncontrolled components

In an **uncontrolled** input the DOM keeps the value, and you read it when needed, using a ref or `FormData`:

```jsx
function handleSubmit(e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.currentTarget));
  console.log(data); // { name: '...', email: '...' }
}
```

Use `defaultValue` (not `value`) to give an uncontrolled input a starting value.

| | Controlled | Uncontrolled |
|---|---|---|
| Value stored in | React state | The DOM |
| Read value | Any time from state | On submit, via ref or `FormData` |
| Instant validation, formatting | Easy | Harder |
| Code needed | More | Less |

### Form actions in React 19

React 19 lets you pass a function to a form's `action` prop. The function receives the form's `FormData`. `useActionState` adds a result state and a pending flag:

```jsx
import { useActionState } from 'react';

async function subscribe(prevState, formData) {
  const email = formData.get('email');
  await new Promise((r) => setTimeout(r, 500)); // pretend API call
  return { message: `Subscribed ${email}` };
}

export default function Newsletter() {
  const [state, formAction, isPending] = useActionState(subscribe, { message: '' });
  return (
    <form action={formAction}>
      <input name="email" type="email" required />
      <button disabled={isPending}>{isPending ? 'Saving...' : 'Subscribe'}</button>
      {state.message && <p>{state.message}</p>}
    </form>
  );
}
```

## Quick revision

- Hooks start with `use`; call them only at the top level of components or custom hooks.
- `useEffect` runs after render; the dependency array controls when; cleanup prevents leaks.
- No array = every render, `[]` = mount only, `[x]` = when `x` changes.
- `useRef` holds DOM nodes or values that should not trigger re-renders.
- `useMemo` caches values, `useCallback` caches functions, `memo` skips re-rendering a component.
- Custom hooks share stateful logic, not state itself.
- Controlled inputs use `value` + `onChange`; uncontrolled inputs use refs, `FormData` and `defaultValue`.
- Always call `e.preventDefault()` in a form's submit handler (not needed with form actions).

## Important exam questions

1. What are hooks? State the rules of hooks and the reason behind them.
2. Explain `useEffect` with its dependency array cases and the cleanup function.
3. Write a component that shows a live clock using `useState` and `useEffect`.
4. Differentiate `useState` and `useRef`. Give two uses of `useRef`.
5. Explain `useMemo` and `useCallback` with an example. When should they be used?
6. What is a custom hook? Write a custom hook to store a value in `localStorage`.
7. Differentiate controlled and uncontrolled components.
8. Write a React registration form with validation using controlled components.
