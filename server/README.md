# ITStudyHub Server

Express + MongoDB (Mongoose) API for ITStudyHub.

## Setup

```bash
cd server
npm install
cp .env.example .env     # then fill in JWT_SECRET and ADMIN_PASSWORD
npm run seed             # creates the admin account, 14 subjects, the study content, a sample quiz and a welcome notice
npm run dev              # http://localhost:5000, restarts on code changes
```

Needs MongoDB running locally (or an Atlas URI in `MONGO_URI`).

The seed only adds what is missing (matched by title), so it is safe to run again. `SEED_CONTENT=false npm run seed` skips the study content and creates only the admin, subjects and starter data.

## Folder structure

```
src/
├── index.js          starts the server after connecting to MongoDB
├── app.js            Express app: security headers, CORS, routes, errors
├── config/db.js      MongoDB connection
├── models/           User, Subject, Resource, Rating, Quiz, QuizAttempt, Doubt, Answer, Progress,
│                     Bookmark, Notification, Notice, Report, InterviewQuestion, BlogPost,
│                     ContactMessage
├── controllers/      logic for each feature
├── routes/           URL -> controller mapping (featureRoutes.js holds the smaller groups)
├── middleware/       auth (JWT + roles), rate limits, file upload (stored in MongoDB, served at /uploads/<filename>), error handler
├── vercel.js         entry point on Vercel, used by client/api/index.js instead of index.js
├── services/ai.js    Claude API calls (doubt answers, summaries, quiz drafts)
├── utils/            helpers, notifications, mailer, points, badges, streaks
└── scripts/
    ├── seed.js            admin, subjects, starter data, then everything in content/
    ├── contentLoader.js   reads content/
    └── content/           study content (see below)
```

## Study content

`src/scripts/content/` holds the content the seed loads:

```
content/
├── resources/<CODE>/*.md    notes and practice papers, one folder per subject code (DSA, DBMS, ...)
├── quizzes/<CODE>.json      [{ title, description, difficulty, durationMinutes, questions: [{ question, options[4], correctAnswer 0-3, explanation }] }]
├── interview/*.json         [{ question, answer, topic, difficulty, tags }]
└── blog/*.md                blog posts
```

Markdown files start with front matter:

```
---
title: Unit 1: Arrays, Linked Lists and Complexity
type: notes                # notes | paper | tutorial
description: One line shown in lists.
access: free               # optional: free | pro | premium (papers default to pro)
---
## First section
...
```

Blog posts use `title` and `tags` (comma separated). Files are loaded in name order; within a subject, the first file shows first in lists. Interview topics: `dsa`, `programming`, `web`, `database`, `os-networks`, `hr`. Quizzes and interview questions can also have an `access` field; without one, quizzes are free and hard interview questions are premium.

## Optional features

All of these are off until you fill in their keys in `.env` (see `.env.example`). The app works without them.

| Feature | Keys | Without the keys |
|---|---|---|
| Password reset + email verification | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | the email (with its link) is printed in the server console |
| Google sign-in | `GOOGLE_CLIENT_ID` | the Google button is hidden, `/api/auth/google` returns 503 |
| AI helper | `ANTHROPIC_API_KEY`, or `AI_ENABLED=true` after `ant auth login`; `ANTHROPIC_MODEL` (default `claude-opus-5-5`), `AI_RATE_LIMIT` (per user per hour, default 20; Premium students get 3x) | AI buttons are hidden, AI routes return 503 |
| Direct UPI payments | `UPI_ID` (e.g. `name@okhdfcbank`), `UPI_NAME` (default ITStudyHub) | Razorpay is used if its keys are set |
| Razorpay payments (used when `UPI_ID` is empty) | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`; `RAZORPAY_WEBHOOK_SECRET` for the webhook | without `UPI_ID` too, buy buttons are disabled and `POST /api/payments/order` returns 503; plans given by an admin still work |

`CONTACT_RATE_LIMIT` sets how many contact-form messages one IP can send per hour (default 5).

`GET /api/auth/config` tells the client which of these are on.

AI requests use the beta `server-side-fallback-2026-07-01` with `fallbacks: "default"`: if the model declines a request for policy reasons, the API retries it on a recommended fallback model. If it still declines, the route returns 422. A saved resource summary is reused, so each file is summarized once.

## Auth

Login and register return `{ token, user }`. Send the token on protected routes:

```
Authorization: Bearer <token>
```

Roles:
- `student`: everyone who registers.
- `teacher`: manages subjects, resources, quizzes and notices, moderates the forum, sees stats and analytics.
- `admin`: everything a teacher can do, plus managing users and roles. The first admin is created by `npm run seed`.

Changing or resetting the password logs out older sessions.

## Plans and access

Users have `plan: { tier: "free" | "pro" | "premium", expiresAt }`, and every user object the API returns has `planTier`: the plan in force right now (`free` once `expiresAt` has passed, `premium` for teachers and admins).

Resources, quizzes and interview questions have `access: "free" | "pro" | "premium"` (default `free`). When the user's plan is lower:

| Item | What the API does |
|---|---|
| Resource | lists and `GET /:id` keep the title and details but drop `file`, `fileUrl`, `url` and `content`, and add `locked: true`; `GET /:id` adds `preview` (the first part of written notes) |
| Quiz | lists add `locked: true`; opening, practising or submitting it returns 402 |
| Interview question | the `answer` is dropped and `locked: true` is added |
| AI helper | creating a summary or an AI doubt answer needs Pro (402) |

402 errors say which plan is needed, e.g. `{ "message": "This quiz is part of the Pro plan. Upgrade to unlock it." }`.

### Payment flow (direct UPI)

Used when `UPI_ID` is set. Nothing tells the server that the money arrived, so an admin checks every payment.

1. `POST /api/payments/order { plan }` returns `{ mode: "upi", orderId, amount, currency, plan, upi: { id, name, note, link } }`. The client shows `link` (`upi://pay?...`) as a QR code. Asking again for the same plan returns the same order until a UTR is sent in.
2. The student pays and sends the 12-digit UTR: `POST /api/payments/upi { orderId, utr }`. The payment becomes `pending` and the admins get a notification. A UTR works once, and a student can have one pending payment at a time (409).
3. An admin looks for the UTR (or the note, e.g. `ITSH4F9A21BC`) in the bank account and checks the amount, then `PATCH /api/admin/payments/:id { action: "approve" | "reject", reason? }`. Approving starts the plan; rejecting marks the payment failed and frees the UTR. The student is notified either way.

### Payment flow (Razorpay)

1. `POST /api/payments/order { plan }`: the server creates a Razorpay order with the plan's price (the client never sends an amount) and returns `{ mode: "razorpay", keyId, orderId, amount, currency, plan, prefill }`.
2. The client opens Razorpay Checkout with these values.
3. `POST /api/payments/verify { orderId, paymentId, signature }`: the server checks the HMAC-SHA256 signature of `orderId|paymentId` with the key secret, marks the payment paid and starts the plan. Calling it twice is safe.
4. The webhook (`payment.captured` / `order.paid`, signature checked with `RAZORPAY_WEBHOOK_SECRET`, amount checked against the order) does the same, so a plan starts even if the browser closes. Whichever arrives first wins; the other changes nothing.

Buying the same plan again extends it from the current end date. Buying a higher plan starts it now. Buying a lower plan while a higher one is active returns 409.

Errors always look like `{ "message": "..." }` with a matching HTTP status (400, 401, 403, 404, 409, 422, 429, 503).

Paginated lists return `{ items, total, page, pages }` and accept `?page=1&limit=10`.

Auth routes are limited to 30 tries per 15 minutes per IP.

## API

Legend:
- **public**: no login needed.
- **user**: logged in.
- **staff**: teacher or admin.
- **admin**: admin only.

### Auth `/api/auth`
| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/config` | public | `{ googleClientId, emailEnabled, aiEnabled }` |
| POST | `/register` | public | `name, email, password, course?, semester?`; sends a verification email |
| POST | `/login` | public | `email, password` |
| POST | `/google` | public | `{ credential }`: ID token from the Google button; links to an existing account with the same email |
| POST | `/forgot-password` | public | `{ email }`; always the same answer |
| POST | `/reset-password/:token` | public | `{ password }`; link valid 1 hour, logs the user in |
| POST | `/verify-email/:token` | public | link valid 24 hours |
| POST | `/resend-verification` | user | |
| GET | `/me` | user | current user |
| PATCH | `/me` | user | `name?, course?, semester?` |
| PATCH | `/me/password` | user | `currentPassword, newPassword` (Google-only accounts can skip `currentPassword`); returns a new `token` |

### Subjects `/api/subjects`
| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/` | public | `?course=&semester=&search=` with `resourceCount`, `quizCount` |
| GET | `/:idOrSlug` | public | e.g. `/database-management-systems`, includes `counts` |
| POST | `/` | staff | `name, code?, description?, course?, semester?` |
| PATCH | `/:id` | staff | same fields |
| DELETE | `/:id` | staff | refused (409) while it has resources or quizzes |

### Resources (notes, previous year papers, tutorials) `/api/resources`
| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/` | public | `?subject=&category=&type=notes\|paper\|tutorial&year=&search=&sort=newest\|oldest\|popular\|rating\|title` paginated; items have `views`, `ratingAvg`, `ratingCount`, `hasContent`, `readingMinutes`, `hasSummary`, `canSummarize` (and `myRating` when logged in), but not the notes text |
| GET | `/:id` | public | includes `content` (the written notes) and the subject's `code` and `category` |
| POST | `/:id/view` | public | counts one open / preview, returns `{ views }` |
| GET | `/:id/summary` | public | `{ summary, generatedAt }` or `{ summary: null }` |
| POST | `/:id/summary` | user | creates the AI summary (written notes, PDF, TXT, PNG, JPG) once; staff can send `{ refresh: true }` |
| GET | `/:id/rating` | public | `{ ratingAvg, ratingCount, myRating }` |
| POST | `/:id/rating` | user | `{ value: 1-5 }`; rating again changes your rating |
| DELETE | `/:id/rating` | user | removes your rating |
| POST | `/` | staff | `multipart/form-data` or JSON: `title, type, subject, description?, year?, url?, file?, content?` (needs a file, a url or `content`: Markdown notes, max 100,000 characters) |
| PATCH | `/:id` | staff | same fields; new `file` replaces the old one, `removeFile=true` drops it, `content: ""` removes the written notes |
| DELETE | `/:id` | staff | also deletes the file, progress and bookmarks for it |

Files: pdf, doc, docx, ppt, pptx, txt, png, jpg, jpeg; max 20 MB (4 MB on Vercel). Open with `http://localhost:5000` + `fileUrl`.

### Quizzes `/api/quizzes`
| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/` | public | `?subject=&difficulty=` without questions, with `questionCount`, `negativeMarking`, `allowPractice` |
| GET | `/:id` | user | students get questions **without** answers |
| POST | `/:id/check` | user | practice mode: `{ questionId, answer }` -> `{ correct, correctAnswer, explanation }`, nothing saved |
| POST | `/:id/attempts` | user | `{ answers: [2, 0, null, ...], timeTakenSeconds? }` option index per question (original order); returns `score, correct, wrong, skipped` and the answers |
| GET | `/:id/attempts` | user | my previous attempts |
| POST | `/generate` | staff | `{ topic, subject?, count? (1-15), difficulty? }` -> AI draft `{ title, description, questions }`, not saved |
| POST | `/` | staff | `title, subject, description?, difficulty?, durationMinutes?, shuffleQuestions?, shuffleOptions?, allowPractice?, negativeMarking? (0, 0.25, 0.33, 0.5, 1), questions: [{ question, options: [..], correctAnswer, explanation? }]` |
| PATCH | `/:id` | staff | sending `questions` replaces all questions |
| DELETE | `/:id` | staff | also deletes attempts |

Score with negative marking: `correct - wrong x negativeMarking`, never below 0. Skipped questions cost nothing.

### Doubt forum `/api/doubts`
Doubts and answers are Markdown, including code blocks.

| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/` | public | `?subject=&status=open\|resolved&tag=&author=&search=` paginated |
| GET | `/:id` | public | doubt with `answers` (AI answers have `isAI: true` and no author) |
| POST | `/` | user | `title, body, subject?, tags?` (array or "a, b") |
| PATCH | `/:id` | author/staff | same fields |
| DELETE | `/:id` | author/staff | also deletes answers |
| POST | `/:id/answers` | user | `{ body }` (max 5000 characters) |
| POST | `/:id/ai-answer` | author/staff | AI helper answers the doubt, once per doubt |
| DELETE | `/:id/answers/:answerId` | answer author/staff (AI answers: doubt author/staff) | |
| PATCH | `/:id/answers/:answerId/accept` | doubt author/staff | marks resolved; call again to un-accept |
| POST | `/:id/answers/:answerId/upvote` | user | toggles upvote (not on your own answer) |

### Progress `/api/progress` (all user)
| Method | Path | Notes |
|---|---|---|
| GET | `/me` | dashboard: overall %, per-subject %, quiz stats, `points { total, thisWeek }`, `streak { current, longest }`, `badges` |
| GET | `/completed?subject=` | ids of resources I completed |
| POST | `/resources/:resourceId` | mark completed |
| DELETE | `/resources/:resourceId` | mark not completed |

Points: 5 per completed resource, best quiz % / 10 per quiz, 3 per answer, 10 per answer accepted by someone else. A streak counts the days in a row with any study action (`APP_TIMEZONE`).

### Bookmarks `/api/bookmarks` (all user)
| Method | Path | Notes |
|---|---|---|
| GET | `/` | my saved resources with `savedAt`, newest first |
| GET | `/ids` | ids only (for the bookmark icons) |
| POST | `/:resourceId` | save |
| DELETE | `/:resourceId` | unsave |

### Notifications `/api/notifications` (all user)
Sent for: an answer on your doubt, your answer accepted or upvoted, an AI answer, a new notice, and new reports (staff).

| Method | Path | Notes |
|---|---|---|
| GET | `/` | `?unread=true` paginated, plus `unread` count |
| GET | `/unread-count` | `{ count }` |
| PATCH | `/:id/read` | |
| PATCH | `/read-all` | |
| DELETE | `/` | deletes my read notifications |

### Notices `/api/notices`
| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/` | public | pinned first, then newest; paginated |
| GET | `/:id` | public | |
| POST | `/` | staff | `title, body (Markdown), pinned?, notify?` (`notify: false` skips notifying everyone) |
| PATCH | `/:id` | staff | same fields |
| DELETE | `/:id` | staff | |

### Reports `/api/reports`
| Method | Path | Access | Body / notes |
|---|---|---|---|
| POST | `/` | user | `{ targetType: "doubt"\|"answer", target, reason: spam\|abusive\|wrong\|other, details? }`; not your own post, once per post |
| GET | `/` | staff | `?status=open\|resolved\|dismissed` paginated, each with the reported `content` (null if deleted) |
| PATCH | `/:id` | staff | `{ status }` |

Deleting a doubt or answer closes its open reports.

### Leaderboard and recommendations (user)
| Method | Path | Notes |
|---|---|---|
| GET | `/api/leaderboard` | `?period=all\|week\|month&limit=20`: students ranked by points (ties share a rank), plus my own row as `me` |
| GET | `/api/recommendations` | `{ continue, resources, quizzes }`, each item with a `reason` |

### Admin `/api/admin`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/stats` | staff | counts of users by role, subjects, resources by type, quizzes, attempts, doubts, notices, open reports, paid `subscribers` |
| GET | `/analytics` | staff | `?days=30` (7-90): per-day series (active users, sign-ups, completions, attempts, doubts, answers), totals, top subjects, resources and quizzes |
| GET | `/users` | admin | `?search=&role=` paginated |
| PATCH | `/users/:id/role` | admin | `{ role: "student" \| "teacher" \| "admin" }` (not your own) |
| PATCH | `/users/:id/plan` | admin | `{ plan: "free" \| "pro" \| "premium", days?: 1-730 }` gives a student a plan by hand (recorded as a manual payment of ₹0); `free` ends the current plan |
| GET | `/payments` | admin | `?status=pending\|paid\|failed\|created&search=` paginated, plus `summary: { revenue, revenueLast30Days, paidCount, pendingCount, subscribers: { pro, premium } }` (amounts in paise) |
| PATCH | `/payments/:id` | admin | `{ action: "approve" \| "reject", reason? }` for a pending direct UPI payment; 409 if it was already reviewed or the student has a higher plan |
| DELETE | `/users/:id` | admin | removes account, progress, attempts, bookmarks, notifications and reports (not yourself) |

### Interview questions `/api/interview`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/` | public | `?topic=&difficulty=&search=` paginated |
| GET | `/topics` | public | `[{ topic, count }]` for every topic |
| GET | `/:id` | public | |
| POST / PATCH / DELETE | `/`, `/:id` | staff | `{ question, answer, topic, difficulty, tags }` |

### Blog `/api/blog`
The website no longer shows the blog (no pages, links or admin tab). The API and the posts in the database are kept so it can be brought back.

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/` | public | `?tag=&search=` paginated, published posts; staff can add `all=true` for drafts |
| GET | `/:slug` | public | the post plus up to 3 `related` posts (an id also works) |
| POST / PATCH / DELETE | `/`, `/:id` | staff | `{ title, body, excerpt?, tags, published }` |

### Contact `/api/contact`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/` | public | `{ name, email, subject, message }`, limited per IP (`CONTACT_RATE_LIMIT`) |
| GET | `/` | staff | `?status=new\|read` paginated |
| PATCH | `/:id` | staff | `{ status: "new" \| "read" }` |
| DELETE | `/:id` | staff | |

### Plans `/api/plans`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/` | public | the active plans in order: `[{ key, name, tagline, price, durationDays, features, highlight }]` (price in rupees); staff can add `?all=true` for inactive ones |
| PATCH | `/:key` | admin | `{ name?, tagline?, price?, durationDays?, features? (array or one per line), highlight?, active? }`; the Free plan's price, days and `active` cannot change; only one plan is highlighted |

### Payments `/api/payments`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/order` | user | `{ plan: "pro" \| "premium" }`, 20 per hour; 503 when no payment method is set up, 400 for staff or the Free plan, 409 for a lower plan than the active one |
| POST | `/verify` | user | Razorpay: `{ orderId, paymentId, signature }` -> `{ payment, user }` |
| POST | `/upi` | user | direct UPI: `{ orderId, utr }` -> the payment, now `pending` |
| POST | `/failed` | user | `{ orderId, reason? }` records a failed attempt |
| GET | `/mine` | user | your pending, paid and failed payments, newest first |
| POST | `/webhook` | Razorpay | needs the `X-Razorpay-Signature` header |

### Site
- `GET /api/stats`: public numbers for the home and about pages (subjects, resources by type, quizzes, questions, posts, students, ratings, per-category counts)
- `GET /api/search?q=`: a few matches each of subjects, resources, quizzes, doubts and interview questions

### Other
- `GET /api/health` -> `{ status, db }`
