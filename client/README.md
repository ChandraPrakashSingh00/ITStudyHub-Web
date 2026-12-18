# ITStudyHub Client

React 19 + Vite frontend. Start the server first (`cd ../server && npm run dev`), then:

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # production files in dist/
```

In development, Vite forwards `/api` and `/uploads` to `http://localhost:5000` (see `vite.config.js`).
If the server runs on another port, start Vite with `API_PROXY_TARGET=http://localhost:5001 npm run dev`.
For a deployed server on another domain, set `VITE_API_URL=https://your-api.example.com` before building.

## Structure

```
src/
├── main.jsx            providers: toast, config, auth, bookmarks
├── App.jsx             all routes (the staff area is loaded only when opened)
├── index.css           design system (colours, light + dark theme, buttons, cards, forms, charts...)
├── api/client.js       fetch wrapper, token storage
├── context/            Auth, Toast, Config (which optional features are on), Bookmarks
├── hooks/              useApi, useAuth, useToast, useConfig, useBookmarks, useCompleted,
│                       useTheme, useDismiss, useDebounce, useTitle
├── components/         Navbar (mega menus), SearchDialog, UserMenu, NotificationBell, Layout,
│                       Footer, Logo, HeroArt, TechArt, Modal, Markdown (+ editor), ResourceItem,
│                       NoteCard, StarRating, PageBanner, Preview / Summary modals,
│                       ReportButton, GoogleButton, charts, route guards, small UI pieces
├── pages/              Home, Login, Register, ForgotPassword, ResetPassword, VerifyEmail,
│                       Subjects, SubjectDetail, ResourceBrowser (library / notes / papers /
│                       tutorials), ResourceRead (notes reader), Interview,
│                       About, Contact, Search, Saved, Quizzes, QuizPlay, Doubts, DoubtDetail,
│                       Notices, Notifications, Leaderboard, Dashboard, Profile,
│                       Pricing, Billing (My plan + receipts)
│   └── admin/          Overview, Analytics, Subjects, Resources, Quizzes, QuizEditor,
│                       Interview, Messages, Notices, Reports, Users, Plans, Payments
└── utils/              formatting helpers, constants (categories, topics), navbar items,
                        file helpers, CSV / Excel quiz import, plans (tiers, prices),
                        checkout (loads Razorpay Checkout and verifies the payment)
```

The Markdown renderer (with code highlighting) and the Excel reader are separate downloads, loaded the first time they are needed.

## Routes

| Path | Who |
|---|---|
| `/`, `/subjects`, `/subjects/:slug`, `/library`, `/notes`, `/papers`, `/tutorials` (each takes `?category=` and `?sort=`), `/read/:id` | everyone |
| `/interview`, `/about`, `/contact`, `/search?q=`, `/quizzes`, `/doubts`, `/doubts/:id`, `/notices`, `/pricing` | everyone |
| `/reset-password/:token`, `/verify-email/:token` | everyone (links from emails) |
| `/login`, `/register`, `/forgot-password` | logged out |
| `/quizzes/:id`, `/dashboard`, `/saved`, `/notifications`, `/leaderboard`, `/profile`, `/billing` | logged in |
| `/admin/*` | teachers and admins (shown as "Manage" for teachers) |
| `/admin/users`, `/admin/plans`, `/admin/payments` | admins |
