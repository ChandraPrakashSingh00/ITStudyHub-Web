---
title: Web Development Unit 2: CSS Selectors, Box Model, Flexbox and Grid
type: notes
description: CSS syntax, selectors, specificity and the cascade, units, the box model, display and position, and page layout with Flexbox and CSS Grid.
---
HTML gives a page its structure, and **CSS** (Cascading Style Sheets) decides how it looks: colours, spacing, fonts and layout. This unit covers how CSS picks elements, how the browser decides which rule wins, how every element is a box, and the two modern layout systems, **Flexbox** and **Grid**.

## Adding CSS to a page

| Method | How | When to use |
|---|---|---|
| Inline | `<p style="color: red">` | Quick tests only; hard to maintain |
| Internal | `<style>` block inside `<head>` | Single-page demos |
| External | `<link rel="stylesheet" href="style.css">` | Real projects: one file styles many pages and is cached |

A CSS **rule** has a **selector** and a **declaration block**:

```css
h1 {
  color: navy;        /* property: value; */
  font-size: 2rem;
}
```

## Selectors

| Selector | Example | Selects |
|---|---|---|
| Universal | `*` | Every element |
| Type | `p` | All `<p>` elements |
| Class | `.card` | Elements with `class="card"` |
| ID | `#logo` | The element with `id="logo"` (ids must be unique) |
| Attribute | `input[type="email"]` | Inputs whose type is email |
| Descendant | `nav a` | `<a>` anywhere inside `<nav>` |
| Child | `ul > li` | `<li>` that are direct children of `<ul>` |
| Adjacent sibling | `h2 + p` | A `<p>` that comes immediately after an `<h2>` |
| General sibling | `h2 ~ p` | All `<p>` siblings after an `<h2>` |
| Group | `h1, h2, h3` | All three types |

### Pseudo-classes and pseudo-elements

A **pseudo-class** selects an element in a particular *state* (single colon). A **pseudo-element** styles a *part* of an element (double colon).

```css
a:hover { text-decoration: underline; }
input:focus { outline: 2px solid royalblue; }
li:nth-child(odd) { background: #f4f4f4; }
li:first-child { font-weight: bold; }

p::first-line { font-variant: small-caps; }
.required::after { content: " *"; color: red; }
```

## The cascade, specificity and inheritance

When two rules set the same property on the same element, the browser decides the winner using the **cascade**:

1. **Importance**: a declaration marked `!important` beats normal ones (avoid using it).
2. **Specificity**: the more specific selector wins.
3. **Source order**: if specificity is equal, the rule written **later** wins.

**Specificity** is counted as (IDs, classes/attributes/pseudo-classes, types/pseudo-elements):

| Selector | Specificity |
|---|---|
| `p` | (0, 0, 1) |
| `.card p` | (0, 1, 1) |
| `#main .card p` | (1, 1, 1) |
| `a:hover` | (0, 1, 1) |

Inline styles beat all selectors (except `!important`). Compare from left to right: one ID beats any number of classes.

**Inheritance**: some properties, mostly text-related ones like `color`, `font-family` and `line-height`, pass from parent to children. Box properties like `margin`, `padding`, `border` and `width` are **not** inherited.

## CSS units

| Unit | Type | Relative to |
|---|---|---|
| `px` | Absolute | One CSS pixel |
| `%` | Relative | The parent (for width) |
| `em` | Relative | Font size of the element itself (for `font-size`, the parent's) |
| `rem` | Relative | Font size of the root `<html>` element (default 16px in most browsers) |
| `vw` / `vh` | Relative | 1% of the viewport width / height |
| `fr` | Grid only | A fraction of the free space in a grid |

Prefer `rem` for font sizes and spacing, so the layout respects the user's browser font setting.

## The box model

Every element is a rectangular **box** made of four layers, from inside to outside:

```text
+---------------- margin ----------------+
|  +------------- border -------------+  |
|  |  +---------- padding ---------+  |  |
|  |  |          content           |  |  |
|  |  +----------------------------+  |  |
|  +----------------------------------+  |
+----------------------------------------+
```

- **Content**: the text or image; sized by `width` and `height`.
- **Padding**: space between content and border; takes the background colour.
- **Border**: the line around the padding.
- **Margin**: transparent space outside the border, separating it from other boxes.

### box-sizing

```css
.box {
  width: 200px;
  padding: 20px;
  border: 5px solid black;
  margin: 10px;
}
```

- With the default `box-sizing: content-box`, `width` sets only the content. Visible width = 200 + 20 + 20 + 5 + 5 = **250px** (margin is extra space outside).
- With `box-sizing: border-box`, `width` includes padding and border. Visible width = **200px**, and the content shrinks to 150px.

Most projects start with this reset because it makes sizes predictable:

```css
*, *::before, *::after { box-sizing: border-box; }
```

**Margin collapsing**: the vertical margins of two block elements next to each other combine into one margin equal to the larger value. A `margin-bottom` of 20px followed by a `margin-top` of 30px gives a 30px gap, not 50px. This does not happen inside flex or grid containers.

## display and position

| `display` value | Behaviour |
|---|---|
| `block` | Starts on a new line, takes full width, accepts width/height |
| `inline` | Stays in the line; width, height and vertical margin have no effect |
| `inline-block` | Stays in the line but accepts width and height |
| `none` | Removed from the page and from layout |
| `flex` / `grid` | Turns the element into a flex or grid container |

`visibility: hidden` hides an element but keeps its space; `display: none` removes the space too.

| `position` value | Behaviour |
|---|---|
| `static` | Default; normal flow; `top`/`left` ignored |
| `relative` | Moved relative to its normal place; its space is kept |
| `absolute` | Removed from flow; placed relative to the nearest **positioned** ancestor |
| `fixed` | Placed relative to the viewport; stays put while scrolling |
| `sticky` | Acts relative until a scroll threshold, then sticks like fixed |

`z-index` controls stacking order of positioned elements: higher values appear on top.

## Flexbox

**Flexbox** is a **one-dimensional** layout system: it arranges items in a row *or* a column. Set `display: flex` on the **container**; its direct children become **flex items**.

### Container properties

| Property | Common values | Effect |
|---|---|---|
| `flex-direction` | `row` (default), `column` | Direction of the **main axis** |
| `justify-content` | `flex-start`, `center`, `space-between`, `space-around`, `space-evenly` | Alignment along the main axis |
| `align-items` | `stretch` (default), `center`, `flex-start`, `flex-end` | Alignment along the **cross axis** |
| `flex-wrap` | `nowrap` (default), `wrap` | Whether items move to a new line |
| `gap` | `1rem` | Space between items |

### Item properties

- `flex-grow`: how much an item grows to fill free space (default 0).
- `flex-shrink`: how much it shrinks when space is short (default 1).
- `flex-basis`: starting size before growing or shrinking (default `auto`).
- `flex: 1` is shorthand for `flex: 1 1 0%`, so all such items share space equally.
- `order` changes the visual order; `align-self` overrides `align-items` for one item.

### Example: a navigation bar

```html
<nav class="navbar">
  <a class="logo" href="/">ITStudyHub</a>
  <ul class="links">
    <li><a href="/notes">Notes</a></li>
    <li><a href="/quizzes">Quizzes</a></li>
  </ul>
</nav>
```

```css
.navbar {
  display: flex;
  justify-content: space-between; /* logo left, links right */
  align-items: center;            /* vertically centred */
  padding: 1rem 2rem;
}
.links {
  display: flex;
  gap: 1.5rem;
  list-style: none;
}
```

**Centring anything** is a classic interview question: `display: flex; justify-content: center; align-items: center;` on the parent.

## CSS Grid

**Grid** is a **two-dimensional** layout system: it controls rows *and* columns at the same time.

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* three equal columns */
  gap: 1rem;
}
.gallery .featured {
  grid-column: span 2; /* this card takes two columns */
}
```

### Named areas for a page layout

```css
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  min-height: 100vh;
}
.page > header { grid-area: header; }
.page > aside  { grid-area: sidebar; }
.page > main   { grid-area: main; }
.page > footer { grid-area: footer; }
```

Other useful properties: `grid-template-rows`, `grid-row`, `grid-column: 1 / 3` (from line 1 to line 3), `justify-items` and `align-items`.

### Flexbox vs Grid

| | Flexbox | Grid |
|---|---|---|
| Dimensions | One (row or column) | Two (rows and columns) |
| Approach | Content-first: items decide their size | Layout-first: you define the tracks |
| Best for | Navbars, toolbars, centring, card rows | Full page layouts, galleries, dashboards |

They work well together: Grid for the page skeleton, Flexbox inside each component.

## Quick revision

- External stylesheets are best for real projects; a rule is selector plus declarations.
- Specificity order: inline > ID > class/attribute/pseudo-class > type; later rules win ties.
- Text properties inherit; box properties (margin, padding, border, width) do not.
- Box model: content, padding, border, margin; `border-box` includes padding and border in `width`.
- Vertical margins between blocks collapse to the larger value.
- `absolute` positions against the nearest positioned ancestor; `fixed` against the viewport.
- Flexbox is one-dimensional (`justify-content` = main axis, `align-items` = cross axis).
- Grid is two-dimensional; `fr`, `repeat()` and `grid-template-areas` build layouts quickly.

## Important exam questions

1. What are the three ways to add CSS to an HTML page? Give the advantages of external CSS.
2. Explain different types of CSS selectors with examples. Differentiate pseudo-classes and pseudo-elements.
3. What is specificity? Calculate the specificity of `#nav ul li.active a`.
4. Explain the CSS box model with a diagram. How does `box-sizing: border-box` change the width calculation?
5. Explain the values of the `position` property with examples.
6. Explain Flexbox container and item properties. Write CSS to centre a div horizontally and vertically.
7. Create a page layout with header, sidebar, main and footer using CSS Grid template areas.
8. Compare Flexbox and CSS Grid.
