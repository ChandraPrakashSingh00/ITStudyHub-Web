---
title: React.js Unit 3: Routing, Data Fetching, Context and Project Structure
type: notes
description: Client-side routing with React Router, fetching API data safely, sharing state with the Context API, environment variables and organising a real React project.
---
Real React apps have many pages, load data from a backend and share data such as the logged-in user across many components. This unit covers **routing** with React Router, **fetching data** from an API without bugs, the **Context API** for shared state, and a clean **project structure** for college and portfolio projects.

## Client-side routing

A React app is usually a **single-page application (SPA)**: the server sends one `index.html`, and JavaScript swaps the content when the URL changes. **Client-side routing** maps URLs to components without a full page reload, so navigation is fast and state is kept.

**React Router** is a widely used routing library for React. From version 7 onwards, everything is imported from the `react-router` package (older code used `react-router-dom`).

```bash
npm install react-router
```

### Setting up routes

Wrap the app in `BrowserRouter`:

```jsx
// src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
```

Declare the routes with `Routes` and `Route`:

```jsx
// src/App.jsx
import { Routes, Route } from 'react-router';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Notes from './pages/Notes.jsx';
import NoteDetail from './pages/NoteDetail.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="notes" element={<Notes />} />
        <Route path="notes/:id" element={<NoteDetail />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
```

- `index` marks the default child route (shown at `/`).
- `:id` is a **URL parameter** (a dynamic segment).
- `path="*"` catches every unknown URL, which is useful for a 404 page.
- A `Route` with only an `element` and no `path` is a **layout route**: its children render inside it.

### Layouts, Link and NavLink

```jsx
// src/components/Layout.jsx
import { NavLink, Outlet } from 'react-router';

export default function Layout() {
  return (
    <>
      <nav>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/notes">Notes</NavLink>
      </nav>
      <main>
        <Outlet /> {/* the matched child route renders here */}
      </main>
    </>
  );
}
```

- Use `<Link to="/notes">` instead of `<a href>` for internal pages. A plain `<a>` reloads the whole app and loses state.
- `<NavLink>` is a `Link` that knows when it is active and adds an `active` class, which is handy for highlighting the current menu item. `end` makes `/` match only exactly.
- `<Outlet />` is the placeholder where nested routes appear, so the navbar and footer stay on every page.

### Reading the URL and navigating in code

```jsx
import { useNavigate, useParams, useSearchParams } from 'react-router';

function NoteActions() {
  const { id } = useParams();                       // /notes/42 -> "42" (always a string)
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') ?? 'summary'; // /notes/42?tab=pdf -> "pdf"
  const navigate = useNavigate();

  return (
    <div>
      <p>Note {id}, tab {tab}</p>
      <button onClick={() => setSearchParams({ tab: 'pdf' })}>Show PDF</button>
      <button onClick={() => navigate(-1)}>Back</button>
      <button onClick={() => navigate('/notes', { replace: true })}>All notes</button>
    </div>
  );
}
```

### Protecting routes

```jsx
import { Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

export function RequireAuth({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

// <Route path="dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
```

This only improves the user experience. Real protection must happen on the **server**, which must check the token on every API request.

React Router also offers a **data mode** (`createBrowserRouter` with route loaders and actions) and a **framework mode**. Declarative mode, shown above, is the simplest place to start.

## Fetching data

React does not include a data-fetching tool; you use `fetch` (or a library such as axios) inside an effect or an event handler. A correct component must handle three situations: **loading**, **error** and **success**. It must also ignore responses that arrive after the component has moved on, or old data can overwrite new data (a **race condition**).

### A reusable useFetch hook

```jsx
// src/hooks/useFetch.js
import { useEffect, useState } from 'react';

export function useFetch(url) {
  const [result, setResult] = useState({ url: null, data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
        return res.json();
      })
      .then((data) => setResult({ url, data, error: null }))
      .catch((err) => {
        if (err.name !== 'AbortError') setResult({ url, data: null, error: err.message });
      });

    return () => controller.abort(); // cancel when url changes or on unmount
  }, [url]);

  const loading = result.url !== url; // still waiting for this url's response
  return { data: result.data, error: result.error, loading };
}
```

```jsx
// src/pages/NoteDetail.jsx
import { useParams } from 'react-router';
import { useFetch } from '../hooks/useFetch.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function NoteDetail() {
  const { id } = useParams();
  const { data: note, loading, error } = useFetch(`${API_URL}/notes/${id}`);

  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  return (
    <article>
      <h1>{note.title}</h1>
      <p>{note.body}</p>
    </article>
  );
}
```

How it works: the effect runs whenever `url` changes. The **cleanup** aborts the old request, so a slow old response can never replace the new one. `loading` is calculated during render instead of being stored.

### Sending data

Requests caused by a user action (submit, delete, like) belong in the **event handler**, not in an effect:

```jsx
async function handleDelete(id) {
  const res = await fetch(`${API_URL}/notes/${id}`, { method: 'DELETE' });
  if (res.ok) setNotes((prev) => prev.filter((n) => n.id !== id));
}
```

In larger apps, a data library such as **TanStack Query**, or React Router loaders, adds caching, retries and background refresh.

### Environment variables in Vite

Keep the API address in a `.env` file at the project root:

```text
VITE_API_URL=http://localhost:5000/api
```

Read it as `import.meta.env.VITE_API_URL`. Only variables starting with `VITE_` reach the browser code. Everything in frontend code is **public**, so never put secret keys there; secrets belong on the server.

## The Context API

### The problem: prop drilling

If the logged-in user is stored in `App` but needed in `Navbar > UserMenu > Avatar`, you must pass it through every component in between, even ones that do not use it. This is **prop drilling**.

### The solution: context

**Context** lets a parent provide a value that any component below it can read directly.

```jsx
// src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  return (
    <AuthContext value={{ user, login, logout }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
```

```jsx
// In main.jsx: <BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

function Navbar() {
  const { user, logout } = useAuth();
  return user ? <button onClick={logout}>Logout {user.name}</button> : <Link to="/login">Login</Link>;
}
```

Three steps: **create** the context, **provide** a value high in the tree, **consume** it with `useContext`. In React 19 you render `<AuthContext value={...}>` directly; older versions use `<AuthContext.Provider value={...}>`.

### When to use context

- Good for data needed in many places that changes rarely: the logged-in user, theme, language.
- Every component that reads a context re-renders when its value changes, so do not put fast-changing data (such as text typed in an input) in a big shared context.
- For very large shared state, libraries such as Redux Toolkit or Zustand are common.

## Project structure

```text
my-app/
├── public/            static files served as-is (favicon, robots.txt)
├── src/
│   ├── assets/        images and fonts imported in code
│   ├── components/    reusable UI pieces (Navbar, Button, NoteCard)
│   ├── pages/         one component per route (Home, Notes, Login)
│   ├── hooks/         custom hooks (useFetch, useLocalStorage)
│   ├── context/       context providers (AuthContext)
│   ├── services/      API helper functions
│   ├── App.jsx        route definitions
│   └── main.jsx       entry point
├── .env               VITE_ variables
├── index.html
├── package.json
└── vite.config.js
```

Good habits:

- **One component per file**, file name in PascalCase matching the component (`NoteCard.jsx`).
- Keep pages thin: they combine components and data; components focus on display.
- Put all API calls in `services/` so the base URL and token handling live in one place.
- `npm run build` creates an optimised `dist/` folder; `npm run preview` serves it locally for testing.
- When hosting an SPA, configure the server to return `index.html` for unknown paths, otherwise refreshing `/notes/42` gives a 404.

## Quick revision

- An SPA changes views on the client; React Router maps URLs to components.
- `BrowserRouter` wraps the app; `Routes`/`Route` define paths; `:id` is a URL parameter; `*` is the 404 route.
- Use `Link`/`NavLink`, not `<a>`, for internal navigation; `Outlet` renders nested routes.
- `useParams`, `useSearchParams` and `useNavigate` read the URL and navigate in code.
- Handle loading, error and success; abort or ignore stale requests in the effect cleanup.
- Vite exposes only `VITE_` variables; frontend code holds no secrets.
- Context = create, provide, consume; it solves prop drilling for rarely changing shared data.
- Organise code into components, pages, hooks, context and services.

## Important exam questions

1. What is client-side routing? How is it different from server-side routing?
2. Explain `BrowserRouter`, `Routes`, `Route`, `Link` and `Outlet` with an example of nested routes.
3. How do you read URL parameters and query strings, and navigate programmatically in React Router?
4. Write a React component that fetches a list from an API and shows loading and error states.
5. What is a race condition in data fetching? How does an effect cleanup prevent it?
6. What is prop drilling? Explain the Context API with a theme or authentication example.
7. How are environment variables used in a Vite React project? Why must secrets not be stored there?
8. Describe a good folder structure for a medium-sized React project.
