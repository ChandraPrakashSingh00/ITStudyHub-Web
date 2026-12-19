# 📚 ITStudyHub – Online Learning Platform

ITStudyHub is an educational website designed to help students learn programming, explore technology-related topics, and improve their technical knowledge through an organized and user-friendly learning platform.

## 🚀 About The Project

ITStudyHub is a web-based learning platform that provides educational resources and programming-related content for students and beginners. The website aims to make learning technology easier, more accessible, and engaging.

A study platform for IT students: subject-wise notes you can read on the site, practice and previous year papers, tutorials, quizzes with instant results, interview questions, a doubt forum, progress tracking with streaks and a leaderboard, and an optional AI helper. Teachers and admins manage it all from one panel.

## ✨ Features

- Modern Homepage Design
- User-Friendly Interface
- Programming Tutorials
- Technology Learning Resources
- Course & Subject Sections
- Responsive Website Layout
- Easy Navigation
- Clean and Modern UI
- Student-Focused Learning Experience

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
| Free, Pro and Premium plans; pay with UPI, card or netbanking; My plan page with receipts | Set each item to Free, Pro or Premium | Edit plans and prices, approve UPI payments, see revenue, give a plan by hand |

### Optional features

These need keys in `server/.env`. Without the keys the app still works and their buttons stay hidden. See [server/.env.example](server/.env.example).

- **Password reset and email verification.** Fill in the `SMTP_*` keys to send real emails. Without them the email, including its link, is printed in the server console.
- **Google sign-in.** Set `GOOGLE_CLIENT_ID`.
- **AI helper (Claude API).** It answers a doubt, summarizes notes and papers, and drafts quiz questions for teachers. Set `ANTHROPIC_API_KEY`. Or sign this machine in with `ant auth login` and set `AI_ENABLED=true`.
- **Online payments.** Set `UPI_ID` for direct UPI, or `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (and `RAZORPAY_WEBHOOK_SECRET` once online) for Razorpay. See [Turn on payments](#turn-on-payments).

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- React and Vite (frontend)
- Node.js and Express (API)
- MongoDB with Mongoose (database)

## 📂 Project Structure

```
ITStudyHub/
├── client/   React + Vite frontend   (http://localhost:5173)
└── server/   Express + MongoDB API   (http://localhost:5000)
```

API reference: [server/README.md](server/README.md)

## 💻 How to Run

```bash
git clone https://github.com/ChandraPrakashSingh00/ITStudyHub-Web.git
cd ITStudyHub-Web
```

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

## Deploy on Vercel

The website and the API run in one Vercel project, on one domain. [client/vercel.json](client/vercel.json) builds the website and sends `/api` and `/uploads` to a function that runs the Express server.

1. Import the repository in Vercel and set **Root Directory** to `client`.
2. Add these environment variables for Production: `MONGO_URI` (a MongoDB Atlas URI), `JWT_SECRET`, and any optional ones you use (`UPI_ID`, `UPI_NAME`, `SMTP_*`...). `PORT`, `NODE_ENV` and `CLIENT_URL` are not needed. Redeploy after changing a variable.
3. In Atlas, under Network Access, allow `0.0.0.0/0`: Vercel has no fixed IP address.
4. Fill the Atlas database once from your computer: put the Atlas URI in `server/.env` and run `npm run seed` in `server/`.
5. Open `https://<your-site>/api/health`. It should answer `{"status":"ok","db":"connected"}`.

Every push to `main` deploys again. Uploaded files are stored in MongoDB; on Vercel a file can be at most 4 MB (20 MB when you run the server yourself). The function runs in Mumbai (`bom1`): change `regions` if your database is somewhere else.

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
- Payment is one-time: direct UPI to your own UPI ID, or Razorpay (UPI, cards, netbanking, wallets). There is no auto-renewal. Buying the same plan again adds its days to the end of the current plan; moving up to Premium starts it right away.
- Students see their plan and printable receipts on `/billing` (My plan).
- Admins can change names, prices, days and features under Admin > Plans, see payments and revenue and approve UPI payments under Admin > Payments, and give a plan by hand (for example after a cash payment) under Admin > Users.

### Turn on payments

There are two ways. If both are set up, direct UPI is used.

**Direct UPI** (no gateway, no fees, every payment is checked by hand)

1. Put your UPI ID in `server/.env` and restart the server:
   ```
   UPI_ID=yourname@okhdfcbank
   UPI_NAME=Your Name
   ```
2. A student chooses a plan on `/pricing`, scans the QR code, pays, and enters the 12-digit UTR number.
3. Admins get a notification. Under Admin > Payments, look for the UTR (or the note, e.g. `ITSH4F9A21BC`) in your bank account and compare the amount, then approve. The plan starts and the student is notified. Reject it if the money did not arrive.

Approve only money you can see in the bank account: anyone can type 12 digits or send a screenshot.

**Razorpay** (confirms payments by itself)

1. Create a free account at [razorpay.com](https://razorpay.com) and, in **Test mode**, open Account & Settings > API Keys > Generate test key.
2. Put the keys in `server/.env` (never in the client and never in git):
   ```
   RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   ```
3. Restart the server. The buttons on `/pricing` now open Razorpay's checkout. In test mode you pay with the test card numbers and UPI IDs from Razorpay's docs; no real money moves.
4. Optional but recommended once the site is online: in Razorpay, add a webhook to `https://<your-api-domain>/api/payments/webhook` with the events `payment.captured`, `order.paid` and `payment.failed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`. The webhook starts the plan even if the student closes the browser right after paying.
5. For real payments, complete Razorpay's account activation (KYC) and switch to **live** keys (`rzp_live_...`).

Without `UPI_ID` or Razorpay keys the pricing page still shows the plans, but the buy buttons are disabled; content locking and admin-given plans keep working.

## 🎯 Project Objective

The main objective of ITStudyHub is to create an accessible learning platform where students can explore programming concepts, develop technical skills, and build a strong foundation in software development.

## 👨‍💻 Developer

**Chandra Prakash Singh**

---

⭐ If you find this project useful, don't forget to give it a star!
