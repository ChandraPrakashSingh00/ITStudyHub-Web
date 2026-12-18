import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import { RequireAuth, GuestOnly } from './components/RouteGuards'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import VerifyEmail from './pages/VerifyEmail'
import Subjects from './pages/Subjects'
import SubjectDetail from './pages/SubjectDetail'
import ResourceBrowser from './pages/ResourceBrowser'
import ResourceRead from './pages/ResourceRead'
import Interview from './pages/Interview'
import About from './pages/About'
import Contact from './pages/Contact'
import Search from './pages/Search'
import Pricing from './pages/Pricing'
import Billing from './pages/Billing'
import Quizzes from './pages/Quizzes'
import QuizPlay from './pages/QuizPlay'
import Doubts from './pages/Doubts'
import DoubtDetail from './pages/DoubtDetail'
import Notices from './pages/Notices'
import Dashboard from './pages/Dashboard'
import Saved from './pages/Saved'
import Notifications from './pages/Notifications'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import { Loader } from './components/ui'

// The staff area is a separate download: students never load it.
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'))
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'))
const AdminSubjects = lazy(() => import('./pages/admin/AdminSubjects'))
const AdminResources = lazy(() => import('./pages/admin/AdminResources'))
const AdminQuizzes = lazy(() => import('./pages/admin/AdminQuizzes'))
const QuizEditor = lazy(() => import('./pages/admin/QuizEditor'))
const AdminNotices = lazy(() => import('./pages/admin/AdminNotices'))
const AdminReports = lazy(() => import('./pages/admin/AdminReports'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const AdminInterview = lazy(() => import('./pages/admin/AdminInterview'))
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'))
const AdminPlans = lazy(() => import('./pages/admin/AdminPlans'))
const AdminPayments = lazy(() => import('./pages/admin/AdminPayments'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route path="verify-email/:token" element={<VerifyEmail />} />

        <Route path="subjects" element={<Subjects />} />
        <Route path="subjects/:slug" element={<SubjectDetail />} />
        <Route path="library" element={<ResourceBrowser key="library" kind="library" />} />
        <Route path="notes" element={<ResourceBrowser key="notes" kind="notes" />} />
        <Route path="papers" element={<ResourceBrowser key="papers" kind="papers" />} />
        <Route path="tutorials" element={<ResourceBrowser key="tutorials" kind="tutorials" />} />
        <Route path="read/:id" element={<ResourceRead />} />
        <Route path="interview" element={<Interview />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="search" element={<Search />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="quizzes" element={<Quizzes />} />
        <Route path="quizzes/:id" element={<RequireAuth><QuizPlay /></RequireAuth>} />
        <Route path="doubts" element={<Doubts />} />
        <Route path="doubts/:id" element={<DoubtDetail />} />
        <Route path="notices" element={<Notices />} />

        <Route path="dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="saved" element={<RequireAuth><Saved /></RequireAuth>} />
        <Route path="notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
        <Route path="leaderboard" element={<RequireAuth><Leaderboard /></RequireAuth>} />
        <Route path="profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="billing" element={<RequireAuth><Billing /></RequireAuth>} />

        <Route
          path="admin"
          element={
            <RequireAuth staff>
              <Suspense fallback={<Loader />}>
                <AdminLayout />
              </Suspense>
            </RequireAuth>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="subjects" element={<AdminSubjects />} />
          <Route path="resources" element={<AdminResources />} />
          <Route path="quizzes" element={<AdminQuizzes />} />
          <Route path="quizzes/new" element={<QuizEditor />} />
          <Route path="quizzes/:id/edit" element={<QuizEditor />} />
          <Route path="notices" element={<AdminNotices />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="interview" element={<AdminInterview />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="users" element={<RequireAuth admin><AdminUsers /></RequireAuth>} />
          <Route path="plans" element={<RequireAuth admin><AdminPlans /></RequireAuth>} />
          <Route path="payments" element={<RequireAuth admin><AdminPayments /></RequireAuth>} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
