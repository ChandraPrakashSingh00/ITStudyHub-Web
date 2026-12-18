---
title: Web Development Unit 1: How the Web Works, HTTP and HTML5
type: notes
description: How a browser loads a page, URLs and DNS, HTTP methods, status codes and headers, HTML5 document structure, semantic tags and forms.
---
Every website you build depends on two things: the **HTTP** conversation between a browser and a server, and the **HTML** that the server sends back. This unit explains what happens when you open a web page, how HTTP requests and responses look, and how to write clean, semantic HTML5 pages and forms.

## How the web works

The web follows the **client–server model**. The **client** (usually a browser) asks for a resource, and the **server** (a program running on a computer connected to the internet) sends it back.

### Parts of a URL

A **URL** (Uniform Resource Locator) is the address of a resource.

```text
https://shop.example.com:443/products/shoes?color=red&page=2#reviews
```

| Part | Example | Meaning |
|---|---|---|
| Scheme (protocol) | `https` | How to talk to the server |
| Host (domain) | `shop.example.com` | Which server |
| Port | `443` | Which "door" on the server (default 80 for HTTP, 443 for HTTPS) |
| Path | `/products/shoes` | Which resource on that server |
| Query string | `?color=red&page=2` | Extra key=value data sent to the server |
| Fragment | `#reviews` | A part of the page; never sent to the server |

### What happens when you type a URL and press Enter

1. **DNS lookup**: the browser converts the domain name into an **IP address**. It checks its cache, the OS cache, and then asks a DNS resolver.
2. **Connection**: it opens a TCP connection to the server (HTTP/3 uses QUIC over UDP instead). For HTTPS, a **TLS handshake** sets up encryption.
3. **HTTP request**: the browser sends a request such as `GET /products/shoes`.
4. **Server processing**: the server reads files or runs code (for example Node.js) and may query a database.
5. **HTTP response**: the server sends a status code, headers and a body (HTML).
6. **Rendering**: the browser parses HTML into the **DOM**, parses CSS into the **CSSOM**, downloads images, CSS and scripts, runs JavaScript, then lays out and paints the page.

## HTTP basics

**HTTP** (HyperText Transfer Protocol) is a **request–response** protocol (HTTP/1.1 messages are plain text, as shown below). It is **stateless**: each request is independent and the server does not remember earlier requests by itself. Websites use **cookies**, sessions or tokens to remember who you are.

### A request and a response

```text
GET /api/products/7 HTTP/1.1
Host: shop.example.com
Accept: application/json
User-Agent: Mozilla/5.0
```

```text
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 44

{"id":7,"name":"Running shoes","price":2499}
```

A request has a **method**, a **path**, **headers** and an optional **body**. A response has a **status line**, **headers** and an optional **body**.

### HTTP methods

| Method | Purpose | Has body? | Safe | Idempotent |
|---|---|---|---|---|
| GET | Read a resource | No | Yes | Yes |
| POST | Create a resource / submit data | Yes | No | No |
| PUT | Replace a resource completely | Yes | No | Yes |
| PATCH | Update part of a resource | Yes | No | Not guaranteed |
| DELETE | Remove a resource | Usually no | No | Yes |

**Safe** means the method does not change data on the server. **Idempotent** means sending the same request many times has the same effect as sending it once.

### Status codes

| Class | Meaning | Common examples |
|---|---|---|
| 1xx | Informational | 101 Switching Protocols |
| 2xx | Success | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirection | 301 Moved Permanently, 302 Found, 304 Not Modified |
| 4xx | Client error | 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found |
| 5xx | Server error | 500 Internal Server Error, 503 Service Unavailable |

Remember the difference: **401** means "you are not logged in (not authenticated)", while **403** means "you are logged in but not allowed (not authorised)".

### Important headers

- `Content-Type`: format of the body, such as `text/html` or `application/json`.
- `Authorization`: credentials, for example `Bearer <token>`.
- `Cookie` / `Set-Cookie`: send and set cookies.
- `Cache-Control`: how long the response may be cached.
- `Location`: the new URL in a redirect.

### HTTP vs HTTPS

**HTTPS** is HTTP sent over an encrypted **TLS** connection. It protects data from being read or changed on the way and proves the server's identity using a **certificate**. Browsers mark plain HTTP sites as "Not secure", so every real site should use HTTPS.

## HTML5 document structure

**HTML** (HyperText Markup Language) describes the structure and meaning of content using **elements** (tags). Every page starts with the same skeleton:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My Portfolio</title>
    <link rel="stylesheet" href="style.css">
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>Hello, I am Asha</h1>
  </body>
</html>
```

- `<!DOCTYPE html>` tells the browser to use standards mode.
- `lang="en"` helps screen readers and search engines.
- `<head>` holds metadata; `<body>` holds visible content.
- The **viewport** meta tag is needed for responsive pages on mobiles.
- `defer` loads the script without blocking parsing and runs it after the HTML is parsed.

### Common elements

- Headings `<h1>` to `<h6>` (use one `<h1>` per page and do not skip levels).
- `<p>` paragraph, `<a href="...">` link, `<img src="..." alt="...">` image.
- Lists: `<ul>` (unordered), `<ol>` (ordered), `<li>` items.
- Tables: `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`. Use tables only for tabular data, not for layout.
- **Block** elements (such as `<div>`, `<p>`, `<h1>`) start on a new line; **inline** elements (such as `<span>`, `<a>`, `<strong>`) stay within a line.

## Semantic HTML5 elements

**Semantic** elements describe the *meaning* of their content, not just its appearance. A `<div>` says nothing; a `<nav>` says "this is navigation".

| Element | Use it for |
|---|---|
| `<header>` | Introductory content or the top banner of a page or section |
| `<nav>` | Main navigation links |
| `<main>` | The main content (only one visible per page) |
| `<section>` | A thematic group of content, usually with a heading |
| `<article>` | Self-contained content: a blog post, a news item, a product card |
| `<aside>` | Side content such as related links or ads |
| `<footer>` | Footer of a page or section |
| `<figure>` / `<figcaption>` | An image or diagram with its caption |

```html
<body>
  <header>
    <nav>
      <a href="/">Home</a>
      <a href="/blog">Blog</a>
    </nav>
  </header>
  <main>
    <article>
      <h1>Learning Flexbox</h1>
      <p>Flexbox makes one-dimensional layouts easy...</p>
    </article>
  </main>
  <footer>&copy; 2026 ITStudyHub</footer>
</body>
```

**Why semantics matter:** screen readers can jump between landmarks, search engines understand the page better, and the code is easier for other developers to read.

## HTML forms

Forms collect user input and send it to a server.

```html
<form action="/register" method="post">
  <label for="name">Full name</label>
  <input id="name" name="name" type="text" required minlength="3">

  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <label for="password">Password</label>
  <input id="password" name="password" type="password" required minlength="8">

  <label for="age">Age</label>
  <input id="age" name="age" type="number" min="16" max="60">

  <fieldset>
    <legend>Course</legend>
    <label><input type="radio" name="course" value="bca"> BCA</label>
    <label><input type="radio" name="course" value="mca"> MCA</label>
  </fieldset>

  <label for="city">City</label>
  <select id="city" name="city">
    <option value="pune">Pune</option>
    <option value="delhi">Delhi</option>
  </select>

  <label><input type="checkbox" name="terms" required> I accept the terms</label>
  <button type="submit">Register</button>
</form>
```

### Key points

- `action` is the URL the data is sent to; `method` is `get` or `post`.
- The `name` attribute is the key sent to the server. An input without `name` is not submitted.
- `<label for="id">` links a label to its input. Clicking the label focuses the input, and screen readers read it aloud.
- Useful **input types**: `text`, `email`, `password`, `number`, `tel`, `url`, `date`, `checkbox`, `radio`, `file`, `range`, `color`.
- **Built-in validation** attributes: `required`, `minlength`, `maxlength`, `min`, `max`, `pattern`, `type="email"`. The browser blocks submission until they pass.
- Client-side validation only improves user experience. Always **validate again on the server**, because users can bypass the browser.

### GET vs POST for forms

| | GET | POST |
|---|---|---|
| Where data goes | In the URL query string | In the request body |
| Visible in URL/history | Yes | No |
| Bookmarkable | Yes | No |
| Suitable for | Search and filters | Login, sign-up, payments, file uploads |

File uploads need `method="post"` and `enctype="multipart/form-data"`.

## Quick revision

- The web uses the client–server model; DNS turns a domain name into an IP address.
- HTTP is a stateless request–response protocol; HTTPS adds TLS encryption.
- GET reads, POST creates, PUT replaces, PATCH updates partly, DELETE removes.
- 2xx success, 3xx redirect, 4xx client error, 5xx server error; 401 is unauthenticated, 403 is forbidden.
- Every HTML5 page needs a doctype, `lang`, `charset` and the viewport meta tag.
- Semantic tags (`header`, `nav`, `main`, `article`, `section`, `footer`) improve accessibility and SEO.
- Form inputs need `name` to be submitted and a `<label>` to be accessible.
- Browser validation is for convenience; the server must validate too.

## Important exam questions

1. Explain the steps that take place when a user enters a URL in the browser.
2. What is HTTP? Why is it called a stateless protocol, and how do websites maintain state?
3. Explain the common HTTP methods. Which of them are safe and which are idempotent?
4. Classify HTTP status codes with two examples of each class. Differentiate 401 and 403.
5. What are semantic elements in HTML5? Explain any five with an example page layout.
6. Write an HTML registration form using text, email, password, radio, checkbox and select inputs with validation.
7. Compare the GET and POST methods of form submission.
8. Differentiate HTTP and HTTPS.
