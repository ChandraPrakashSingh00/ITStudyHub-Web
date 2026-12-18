---
title: Web Development Unit 3: Responsive Design, Accessibility and Deployment Basics
type: notes
description: Responsive design with the viewport tag, fluid layouts, media queries and responsive images, accessibility basics, simple performance tips and deploying a website.
---
A large share of users, especially in India, open websites mainly on mobile phones, so a site that only works on a laptop screen is not finished. This unit covers **responsive design** (one site that adapts to every screen), **accessibility** (a site that everyone, including people with disabilities, can use) and the basics of **deploying** a site so others can open it.

## Responsive web design

**Responsive web design** means building one website whose layout adapts to the size of the screen, instead of building separate mobile and desktop sites. It rests on three ideas:

1. **Fluid layouts**: widths in relative units (`%`, `fr`, `rem`) instead of fixed pixels.
2. **Flexible images and media**: images that shrink to fit their container.
3. **Media queries**: CSS that applies only when the screen matches a condition.

### Step 1: the viewport meta tag

Without this tag, mobile browsers pretend the screen is about 980px wide and zoom out, so your media queries never work as expected.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

### Step 2: fluid containers and images

```css
.container {
  width: 90%;
  max-width: 1100px;  /* never wider than this on big screens */
  margin: 0 auto;     /* centre it */
}

img, video {
  max-width: 100%;    /* never overflow the parent */
  height: auto;       /* keep the aspect ratio */
}
```

### Step 3: media queries

A **media query** applies CSS only when a condition is true, such as a minimum width.

```css
/* Mobile-first: base styles are for small screens */
.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

/* Tablets and up */
@media (min-width: 768px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}

/* Laptops and up */
@media (min-width: 1024px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
```

Other useful media features: `max-width`, `orientation: landscape`, `prefers-color-scheme: dark` and `prefers-reduced-motion: reduce`.

### Mobile-first vs desktop-first

| | Mobile-first | Desktop-first |
|---|---|---|
| Base CSS targets | Small screens | Large screens |
| Media queries use | `min-width` | `max-width` |
| Advantage | Simpler base CSS, less code for phones, forces you to prioritise content | Easier when adapting an old desktop site |

Mobile-first is the recommended approach for new projects.

### Breakpoints

A **breakpoint** is the width at which the layout changes. There is no official list; values around 640px, 768px, 1024px and 1280px are common. A better rule is to resize the browser and add a breakpoint **where your content starts to look broken**, not for specific phone models.

### Responsive without media queries

Modern CSS can adapt on its own:

```css
/* As many 250px-or-wider columns as fit; they wrap automatically */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

/* Font size grows with the screen but stays between 1.5rem and 3rem */
h1 { font-size: clamp(1.5rem, 4vw, 3rem); }
```

Flexbox with `flex-wrap: wrap` also lets items move to the next line when space runs out.

### Responsive images

Sending a 2000px photo to a small phone wastes data. `srcset` and `sizes` let the browser pick a suitable file:

```html
<img
  src="hero-800.jpg"
  srcset="hero-400.jpg 400w, hero-800.jpg 800w, hero-1600.jpg 1600w"
  sizes="(max-width: 600px) 100vw, 50vw"
  alt="Students working together in a computer lab">
```

The `<picture>` element lets you show a different crop or format for different screens (**art direction**):

```html
<picture>
  <source media="(min-width: 768px)" srcset="banner-wide.webp">
  <img src="banner-square.jpg" alt="ITStudyHub banner">
</picture>
```

### Testing

Use the **device toolbar** in browser developer tools (Chrome or Firefox) to preview different screen sizes, and always test on at least one real phone as well.

## Accessibility basics

**Web accessibility (a11y)** means people with disabilities can perceive, understand, navigate and interact with your site. This includes blind users with **screen readers**, users who navigate with only a **keyboard**, people with low vision or colour blindness, and people with hearing or cognitive disabilities. Accessible sites are also easier for everyone to use, easier for search engines to understand, and a legal requirement in many places.

The international guideline is **WCAG** (Web Content Accessibility Guidelines). It is built on four principles, remembered as **POUR**:

| Principle | Meaning | Example |
|---|---|---|
| Perceivable | Users can see or hear the content | Alt text for images, captions for videos |
| Operable | Users can operate the interface | Everything works with a keyboard |
| Understandable | Content and controls are clear | Clear labels and error messages |
| Robust | Works with assistive technologies | Valid, semantic HTML |

### Practical checklist

1. **Use semantic HTML.** A real `<button>` is focusable and works with Enter and Space automatically. A `<div onclick>` is not.
2. **Write alt text.** Describe what the image shows or does: `alt="Bar chart of exam results by subject"`. Use `alt=""` for purely decorative images so screen readers skip them.
3. **Label every input** with `<label for="...">`. Placeholder text is not a replacement for a label.
4. **Keep headings in order**: one `<h1>`, then `<h2>`, `<h3>`, without skipping levels. Screen reader users jump between headings.
5. **Support the keyboard.** Users press Tab to move between links, buttons and inputs. Never remove the focus outline without adding a visible replacement:

   ```css
   button:focus-visible {
     outline: 3px solid #1d4ed8;
     outline-offset: 2px;
   }
   ```

6. **Check colour contrast.** WCAG level AA asks for a contrast ratio of at least **4.5:1** for normal text and **3:1** for large text. Do not use colour alone to show meaning (for example, show an error icon and message, not just a red border).
7. **Set the page language** with `<html lang="en">`.
8. **Use meaningful link text** such as "Download DBMS notes" instead of "click here".

### ARIA in brief

**ARIA** (Accessible Rich Internet Applications) attributes add extra information for assistive technology when HTML alone is not enough.

```html
<button aria-label="Close dialog">✕</button>
<button aria-expanded="false" aria-controls="menu">Menu</button>
<div role="alert">Your form has 2 errors.</div>
```

The first rule of ARIA: **if a native HTML element does the job, use it instead of ARIA**. Wrong ARIA is worse than no ARIA.

## Performance basics

A fast site is part of a good mobile experience:

- Compress images and use modern formats such as WebP or AVIF.
- Add `loading="lazy"` to images below the fold so they load only when needed.
- Minify CSS and JavaScript (build tools such as Vite do this for you).
- Load scripts with `defer` so they do not block HTML parsing.
- Use browser caching through `Cache-Control` headers.

Lighthouse, built into Chrome DevTools, audits performance, accessibility, SEO and best practices and suggests fixes.

## Deployment basics

**Deployment** means putting your site on a server connected to the internet so anyone can open it with a URL.

### Static vs dynamic sites

| | Static site | Dynamic site / full-stack app |
|---|---|---|
| What is served | Fixed HTML, CSS, JS files | Pages or JSON generated by server code |
| Server needed | Any file server or CDN | A running process (for example Node.js) and usually a database |
| Examples | Portfolio, documentation, React build output | E-commerce site, REST API with login |
| Typical hosting | GitHub Pages, Netlify, Vercel, Cloudflare Pages | Render, Railway, a cloud VM, managed platforms |

### A typical workflow

1. Keep your code in **Git** and push it to GitHub.
2. Connect the repository to a hosting platform.
3. The platform runs the **build command** (for example `npm run build`) and publishes the output folder (for example `dist`).
4. Every new push to the main branch triggers a fresh deployment (**continuous deployment**).

```bash
git add .
git commit -m "Add responsive gallery"
git push origin main
```

### Domains, DNS and HTTPS

- Buy a **domain name** from a registrar and point it to your host using **DNS records**: an **A record** maps a name to an IPv4 address; a **CNAME record** maps a name to another name.
- Most hosts provide free **HTTPS certificates** (often from Let's Encrypt) and renew them automatically.

### Before you deploy

- Remove secrets from the code; set them as **environment variables** on the host.
- Test the production build locally.
- Check that all links use correct relative paths and that there are no console errors.
- For single-page apps with client-side routing, configure the host to send `index.html` for unknown paths, or page refreshes will show 404.

## Quick revision

- Responsive design = fluid layouts + flexible images + media queries.
- Always add `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Mobile-first uses `min-width` media queries; add breakpoints where the content breaks.
- `repeat(auto-fit, minmax(250px, 1fr))` and `clamp()` give responsiveness without media queries.
- `srcset`/`sizes` and `<picture>` serve the right image for each screen.
- Accessibility follows WCAG's POUR principles; semantic HTML, alt text, labels, keyboard focus and contrast (4.5:1) matter most.
- Use native HTML before ARIA.
- Static sites go on file hosts/CDNs; full-stack apps need a running server; keep secrets in environment variables.

## Important exam questions

1. What is responsive web design? Explain its three main components.
2. Why is the viewport meta tag necessary? What happens without it?
3. Explain media queries with syntax. Write CSS that shows one, two and three columns on mobile, tablet and desktop.
4. Compare mobile-first and desktop-first design approaches.
5. How do `srcset`, `sizes` and the `<picture>` element help in responsive images?
6. What is web accessibility? Explain the POUR principles of WCAG.
7. List six practical steps to make a web page accessible.
8. Explain the steps to deploy a static website. Differentiate static and dynamic hosting.
