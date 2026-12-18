---
title: React.js model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. What is JSX?
2. Why must the name of a React component start with a capital letter?
3. Give two differences between props and state.
4. What is the purpose of the `key` prop when rendering lists?
5. What is a React fragment? Why is it used?
6. State the two rules of hooks.
7. What does an empty dependency array in `useEffect` mean?
8. What is a controlled component?
9. What is the use of `<Outlet />` in React Router?
10. What is prop drilling?

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Explain the main features of React. What are the virtual DOM and reconciliation?
2. Explain the `useState` hook with an example. Why should state be updated immutably, and when should an updater function be used?
3. Explain the `useEffect` hook and its cleanup function with a timer example.
4. Explain the `useRef` hook with two uses. How is it different from `useState`?
5. Explain different ways of conditional rendering in React. What is the problem with `{count && <Badge />}`?
6. Explain the Context API with `createContext`, a provider and `useContext`, using a theme example.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. Explain components and props in detail, including default values and the `children` prop. Write a `ProductList` component that renders an array of products using a `ProductCard` component with proper keys.
2. Write a controlled registration form in React with name, email, password and course (select) fields. Validate the inputs, show error messages, and log the data on submit.
3. Explain `BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `useParams` and `useNavigate`. Write an app with Home, About, a Users list and a User detail page at `/users/:id`, plus a 404 page, using a shared layout.
4. Write a component that fetches posts from an API and shows loading, error and success states. Explain race conditions in data fetching and how the effect cleanup prevents them. Convert the logic into a custom hook `useFetch`.
5. (a) What are custom hooks? Write a `useLocalStorage` hook and use it in a component. (b) Describe a good folder structure for a React project and explain how environment variables work in a Vite project.

## Answer hints for Section A

1. JSX is a syntax extension that lets you write HTML-like markup in JavaScript; it is compiled into function calls that create React elements.
2. Lowercase tags are treated as built-in HTML elements, while capitalised names are treated as components.
3. Props come from the parent and are read-only; state belongs to the component and is changed with its setter function.
4. Keys identify each item between renders so React can correctly add, remove and reorder items; they must be unique among siblings and stable.
5. `<>...</>` groups several elements so a component can return them without adding an extra DOM node.
6. Call hooks only at the top level (not inside loops, conditions or nested functions), and only from function components or custom hooks.
7. The effect runs only once after the first render (mount), and its cleanup runs when the component unmounts.
8. A form input whose value comes from React state and is updated through `onChange`, so state is the single source of truth.
9. It is a placeholder inside a parent (layout) route where the matched child route is rendered.
10. Passing props through intermediate components that do not need them, only to reach a deeply nested component; context solves it.
