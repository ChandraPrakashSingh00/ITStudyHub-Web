import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { ChevronDown, Menu, X, Sun, Moon, Search, UserRound, UserPlus } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { useDismiss } from '../hooks/useDismiss'
import { NAV_ITEMS, isNavActive } from '../utils/navigation'
import Logo from './Logo'
import NotificationBell from './NotificationBell'
import UserMenu from './UserMenu'
import SearchDialog from './SearchDialog'

const HOVER_CLOSE_DELAY = 180

function MegaMenu({ item, onNavigate }) {
  return (
    <div className={`mega-menu ${item.extra ? 'with-extra' : ''}`} role="menu" aria-label={item.label}>
      <div className="mega-list">
        {item.items.map(({ to, label, desc, icon: Icon }) => (
          <Link key={to} to={to} className="mega-item" role="menuitem" onClick={onNavigate}>
            <span className="mega-icon">
              <Icon size={18} />
            </span>
            <span>
              <span className="mega-label">{label}</span>
              {desc && <span className="mega-desc">{desc}</span>}
            </span>
          </Link>
        ))}
      </div>
      {item.extra && (
        <div className="mega-extra">
          <div className="mega-extra-title">{item.extra.title}</div>
          {item.extra.links.map(({ to, label }) => (
            <Link key={to} to={to} className="mega-extra-link" role="menuitem" onClick={onNavigate}>
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const { user } = useAuth()
  const { theme, toggle: toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState(null) // label of the open dropdown
  const [searchOpen, setSearchOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  const closeTimer = useRef(null)
  const navRef = useDismiss(openMenu !== null, () => setOpenMenu(null))

  // A new page closes every menu (state adjusted during render, not in an effect)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpenMenu(null)
    setMobileOpen(false)
  }

  // "/" or Ctrl+K opens search from anywhere except text fields
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const closeAll = () => {
    setOpenMenu(null)
    setMobileOpen(false)
  }

  // Hover opens dropdowns for mouse users only; touch and keyboard use click
  const hoverOpen = (label) => (e) => {
    if (e.pointerType !== 'mouse' || mobileOpen) return
    clearTimeout(closeTimer.current)
    setOpenMenu(label)
  }
  const hoverClose = (e) => {
    if (e.pointerType !== 'mouse' || mobileOpen) return
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpenMenu(null), HOVER_CLOSE_DELAY)
  }

  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`

  return (
    <header className={`navbar ${mobileOpen ? 'open' : ''}`}>
      <div className="nav-container navbar-inner">
        <Logo onClick={closeAll} />

        <div className="nav-panel">
          <nav className="nav-links" aria-label="Main" ref={navRef}>
            {NAV_ITEMS.map((item) =>
              item.items ? (
                <div
                  key={item.label}
                  className={`nav-group ${openMenu === item.label ? 'open' : ''}`}
                  onPointerEnter={hoverOpen(item.label)}
                  onPointerLeave={hoverClose}
                >
                  <button
                    type="button"
                    className={`nav-link ${isNavActive(item, pathname) ? 'active' : ''}`}
                    aria-expanded={openMenu === item.label}
                    aria-haspopup="menu"
                    onClick={() => setOpenMenu((m) => (m === item.label ? null : item.label))}
                  >
                    {item.label}
                    <ChevronDown size={15} className="nav-caret" />
                  </button>
                  {openMenu === item.label && <MegaMenu item={item} onNavigate={closeAll} />}
                </div>
              ) : (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass} onClick={closeAll}>
                  {item.icon && <item.icon size={18} />}
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-icon nav-round nav-search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              title="Search ( / )"
            >
              <Search size={19} />
            </button>
            <button
              type="button"
              className="btn btn-icon nav-round"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            {user ? (
              <>
                <NotificationBell onNavigate={closeAll} />
                <UserMenu onNavigate={closeAll} />
              </>
            ) : (
              <>
                <Link to="/login" className="btn nav-login" onClick={closeAll}>
                  <UserRound size={19} /> Login
                </Link>
                <Link to="/register" className="btn btn-primary nav-register" onClick={closeAll}>
                  <UserPlus size={19} /> Register
                </Link>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-icon nav-search-mobile"
          onClick={() => setSearchOpen(true)}
          aria-label="Search"
        >
          <Search size={21} />
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-icon nav-toggle"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
    </header>
  )
}
