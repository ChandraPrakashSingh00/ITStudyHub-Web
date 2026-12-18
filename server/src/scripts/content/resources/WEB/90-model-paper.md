---
title: Web Development model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. What is DNS? Why is it needed when you open a website?
2. Differentiate the HTTP status codes 401 and 403.
3. What is the purpose of `<meta name="viewport" content="width=device-width, initial-scale=1">`?
4. Name any four HTML5 semantic elements and state where each is used.
5. Why should every form input have a `name` attribute and an associated `<label>`?
6. A box has `width: 300px; padding: 10px; border: 2px solid;`. What is its visible width with `content-box` and with `border-box`?
7. Differentiate a pseudo-class and a pseudo-element with one example each.
8. What does the `justify-content` property do in Flexbox? Name two of its values.
9. What is a media query? Write its basic syntax.
10. What is alt text? Why is it important?

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Explain the sequence of steps that take place when a user types a URL in the browser and presses Enter.
2. Explain the structure of an HTTP request and an HTTP response with an example of each. Compare the GET and POST methods.
3. What is specificity in CSS? Explain how the cascade decides which rule wins, and calculate the specificity of `#menu .item a:hover`.
4. Explain the values of the CSS `position` property (`static`, `relative`, `absolute`, `fixed`, `sticky`) with examples.
5. Compare the mobile-first and desktop-first approaches. Write mobile-first media queries that show a card grid in one, two and three columns.
6. What is web accessibility? Explain the four POUR principles of WCAG with one practical example each.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. (a) What are semantic elements in HTML5? Explain their benefits. (b) Write the HTML structure of a blog home page with a header, navigation, a list of articles, a sidebar and a footer using semantic tags.
2. Write the HTML and CSS for a student registration form with name, email, password, gender (radio buttons), course (drop-down), date of birth and a terms checkbox. Use HTML5 validation attributes, and centre the form as a card on the page.
3. Explain the CSS box model in detail with a diagram. Explain `box-sizing`, margin collapsing and the difference between `display: none` and `visibility: hidden`.
4. Explain Flexbox and CSS Grid with their important properties. Write CSS for a page layout with header, sidebar, main content and footer using grid template areas, which becomes a single column on screens narrower than 768px.
5. (a) Explain responsive images using `srcset`, `sizes` and the `<picture>` element. (b) Explain the steps to deploy a static website, including hosting, domain DNS records and HTTPS.

## Answer hints for Section A

1. DNS (Domain Name System) translates a domain name such as `example.com` into the IP address of the server; the browser needs the IP address to connect.
2. 401 Unauthorized means the user is not authenticated (missing or invalid credentials); 403 Forbidden means the user is known but not allowed to access the resource.
3. It makes mobile browsers use the device width as the layout width at zoom level 1; without it, pages are shown zoomed out and media queries do not work as expected.
4. Any four of `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`, `figure`, with a one-line use for each.
5. `name` is the key under which the value is sent to the server; a `<label>` is read by screen readers and makes the click area larger.
6. `content-box`: 300 + 2×10 + 2×2 = 324px. `border-box`: 300px (the content area shrinks to 276px).
7. A pseudo-class selects an element in a state, such as `a:hover`; a pseudo-element styles a part of an element, such as `p::first-line`.
8. It aligns and distributes flex items along the main axis; values include `flex-start`, `center`, `space-between` and `space-evenly`.
9. A media query applies CSS only when a condition is true: `@media (min-width: 768px) { ... }`.
10. Alt text is a text description of an image, read by screen readers and shown if the image fails to load; decorative images use `alt=""`.
