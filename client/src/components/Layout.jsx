import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from './Navbar'
import EmailBanner from './EmailBanner'
import Footer from './Footer'

// These pages draw their own full-width sections
const FULL_WIDTH = ['/', '/about']

export default function Layout() {
  const { pathname } = useLocation()
  const fullWidth = FULL_WIDTH.includes(pathname)

  // Start every new page at the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Navbar />
      <EmailBanner />
      <main className={`main ${fullWidth ? 'main-full' : ''}`}>
        {fullWidth ? (
          <Outlet />
        ) : (
          <div className="container">
            <Outlet />
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
