# ITStudyHub

A study platform for IT students: subject-wise notes you can read on the site, practice and previous year papers, tutorials, quizzes with instant results, interview questions, a doubt forum, progress tracking with streaks and a leaderboard, and an optional AI helper. Teachers and admins manage it all from one panel.

```
ITStudyHub/
├── client/   React + Vite frontend   (http://localhost:5173)
└── server/   Express + MongoDB API   (http://localhost:5000)
```

## Run it locally

Needs Node.js 20+ and MongoDB running locally.

**1. Server** (first terminal)

```bash
cd server
npm install
cp .env.example .env      # skip if .env already exists; set JWT_SECRET and ADMIN_PASSWORD
npm run seed              # admin account, 14 subjects and the study content (see below)
npm run dev
```

**2. Client** (second terminal)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. The client forwards `/api` and `/uploads` to the server, so no extra setup is needed.

Log in as admin with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`, or sign up as a student.

If port 5000 is taken, start the server on another port (`PORT=5001` in `server/.env`) and the client with `API_PROXY_TARGET=http://localhost:5001 npm run dev`.

## Study content

`npm run seed` fills the site with content written for ITStudyHub. It lives in [server/src/scripts/content/](server/src/scripts/content/):

| Folder | What | Amount |
|---|---|---|
| `resources/<SUBJECT CODE>/` | Notes in Markdown, read on the site at `/read/:id` (with print / save as PDF), and one practice paper per subject | 3 units + 1 paper for each of the 14 subjects |
| `quizzes/<SUBJECT CODE>.json` | One 10-question quiz per subject | 14 quizzes |
| `interview/*.json` | Interview questions with answers, by topic | 40 (plus 14 starter ones) |

The practice papers follow the usual semester exam pattern and say so at the top. They are **not** official university papers: upload your university's real previous year papers from the admin panel (Resources > Add resource, type "Previous year paper", with the year).

The seed only adds what is missing, so running it again is safe and never overwrites your edits. To add more content, put a file in the same format in the folder and run `npm run seed` again, or write it in the admin panel (Resources > Add resource > Write notes).

## Plans and payments

Three plans, shown on `/pricing`:

| Plan | Default price | What it adds |
|---|---|---|
| Free | ₹0 | All free notes, tutorials and quizzes, doubt forum, interview questions, dashboard and leaderboard |
| Pro | ₹99 for 30 days | Practice papers, the AI helper (summaries and doubt answers), notes and quizzes marked Pro |
| Premium | ₹199 for 30 days | Everything in Pro, answers to hard interview questions, 3x the AI limit, priority replies to contact messages |

- Every note, paper, quiz and interview question has an **access** level (Free, Pro or Premium), set in its admin form. Locked notes show a short preview and an upgrade card; locked files, links, quiz questions and answers are never sent to the browser.
- By default the seeded practice papers are Pro and the answers to the seeded hard interview questions are Premium. Everything else is Free.
- Teachers and admins get every feature for free.
- Payment is a one-time Razorpay checkout (UPI, cards, netbanking, wallets). There is no auto-renewal. Buying the same plan again adds its days to the end of the current plan; moving up to Premium starts it right away.
- Students see their plan and printable receipts on `/billing` (My plan).
- Admins can change names, prices, days and features under Admin > Plans, see payments and revenue under Admin > Payments, and give a plan by hand (for example after a cash or direct UPI payment) under Admin > Users.

### Turn on payments

1. Create a free account at [razorpay.com](https://razorpay.com) and, in **Test mode**, open Account & Settings > API Keys > Generate test key.
2. Put the keys in `server/.env` (never in the client and never in git):
   ```
   RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   ```
3. Restart the server. The buttons on `/pricing` now open Razorpay's checkout. In test mode you pay with the test card numbers and UPI IDs from Razorpay's docs; no real money moves.
4. Optional but recommended once the site is online: in Razorpay, add a webhook to `https://<your-api-domain>/api/payments/webhook` with the events `payment.captured`, `order.paid` and `payment.failed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`. The webhook starts the plan even if the student closes the browser right after paying.
5. For real payments, complete Razorpay's account activation (KYC) and switch to **live** keys (`rzp_live_...`).

Without the keys the pricing page still shows the plans, but the buy buttons are disabled; content locking and admin-given plans keep working.

## Features

| Students | Teachers | Admins |
|---|---|---|
| Browse subjects by category, notes, papers and tutorials; sort by newest, most viewed or top rated | Add / edit subjects | Everything teachers can do |
| Read notes on the site with a table of contents, print or save them as PDF | Upload files, add links or write notes in Markdown | Manage users and give the teacher or admin role |
| Preview PDFs, text files and images without downloading; rate and save resources | Write interview questions | |
| Timed quizzes (with shuffling and negative marking) or practice mode with instant feedback | Build quizzes, import questions from CSV / Excel | |
| Ask doubts in Markdown with code blocks, answer, upvote, accept, report | Post notices, review reports, moderate the forum | |
| Dashboard with streak, points, badges and recommendations; weekly leaderboard | Analytics charts: active users, activity, top subjects, resources and quizzes | |
| Interview questions by topic, site-wide search (press `/`), contact form | Read contact messages | |
| Notifications, notice board, dark mode | | |
| Free, Pro and Premium plans; pay with UPI, card or netbanking; My plan page with receipts | Set each item to Free, Pro or Premium | Edit plans and prices, see payments and revenue, give a plan by hand |

### Optional features

These need keys in `server/.env`. Without the keys the app still works and their buttons stay hidden. See [server/.env.example](server/.env.example).

- **Password reset and email verification.** Fill in the `SMTP_*` keys to send real emails. Without them the email, including its link, is printed in the server console.
- **Google sign-in.** Set `GOOGLE_CLIENT_ID`.
- **AI helper (Claude API).** It answers a doubt, summarizes notes and papers, and drafts quiz questions for teachers. Set `ANTHROPIC_API_KEY`. Or sign this machine in with `ant auth login` and set `AI_ENABLED=true`.
- **Online payments (Razorpay).** Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (and `RAZORPAY_WEBHOOK_SECRET` once online). See [Turn on payments](#turn-on-payments).

API reference: [server/README.md](server/README.md)
