/**
 * App.jsx — Root Application Component
 *
 * ─── REACT 19 FEATURES DEMONSTRATED HERE ─────────────────────────
 * 1. <title> / <meta> as JSX (Metadata support — React 19 native)
 *    BEFORE: You needed react-helmet or react-helmet-async
 *    AFTER:  Just render <title> / <meta> anywhere in JSX tree
 *
 * 2. Suspense boundaries — concurrent rendering for async components
 *
 * ─── WHY ROUTING IS STRUCTURED THIS WAY ─────────────────────────
 * React Router v7 is used. Each <Route> maps to a "page".
 * Pages are thin wrappers that import "feature" components.
 * This mirrors real-world production architecture.
 */

import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Suspense, lazy } from 'react';

// Lazy-loaded pages (demonstrates Suspense / code splitting)
const DashboardPage       = lazy(() => import('./pages/DashboardPage'));
const UsersPage           = lazy(() => import('./pages/UsersPage'));
const AddUserPage         = lazy(() => import('./pages/AddUserPage'));
const EditUserPage        = lazy(() => import('./pages/EditUserPage'));
const OptimisticPage      = lazy(() => import('./pages/OptimisticPage'));
const ActionStatePage     = lazy(() => import('./pages/ActionStatePage'));
const FormStatusPage      = lazy(() => import('./pages/FormStatusPage'));
const RefsPage            = lazy(() => import('./pages/RefsPage'));

// ─── Avatar Color Generator ────────────────────────────────────────
const AVATAR_COLORS = [
  '#6c63ff','#48d1cc','#ff6b6b','#fbbf24','#34d399','#60a5fa','#f472b6',
];
export function getAvatarColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
export function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

// ─── Page Loader (shown by Suspense while chunk loads) ────────────
function PageLoader() {
  return (
    <div className="loading-state">
      <div className="spinner spinner-lg" />
      <p>Loading page…</p>
    </div>
  );
}

// ─── Sidebar Navigation ───────────────────────────────────────────
const NAV_ITEMS = [
  { to: '/',             icon: '🏠', label: 'Dashboard' },
  { to: '/users',        icon: '👥', label: 'User List',    badge: 'CRUD' },
  { to: '/users/add',    icon: '➕', label: 'Add User',     badge: 'Actions' },
  { to: '/optimistic',   icon: '⚡', label: 'Optimistic',   badge: 'New' },
  { to: '/action-state', icon: '🎯', label: 'useActionState', badge: 'New' },
  { to: '/form-status',  icon: '📋', label: 'useFormStatus',  badge: 'New' },
  { to: '/refs',         icon: '📌', label: 'Ref Improvements', badge: 'New' },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        {/*
          ✅ REACT 19 FEATURE: Native <title> support
          You can render <title> inside any component and React 19
          will hoist it to <head> automatically.
          No react-helmet needed!
        */}
        <title>React 19 Learning Lab</title>
        <h2>⚛️ React 19 Lab</h2>
        <p>Hands-on Learning Project</p>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {NAV_ITEMS.map(({ to, icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{icon}</span>
            <span>{label}</span>
            {badge && <span className="nav-badge">{badge}</span>}
          </NavLink>
        ))}

        <div className="nav-section-label" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
          React 19
        </div>
        <div style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          v19.2.6 · Vite 8 · RR v7
        </div>
      </nav>
    </aside>
  );
}

// ─── App Root ─────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          {/*
            Suspense wraps all lazy-loaded pages.
            When a page chunk is loading, <PageLoader> shows instead.
            This is concurrent React — the UI stays interactive.
          */}
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/"              element={<DashboardPage />} />
              <Route path="/users"         element={<UsersPage />} />
              <Route path="/users/add"     element={<AddUserPage />} />
              <Route path="/users/:id/edit" element={<EditUserPage />} />
              <Route path="/optimistic"    element={<OptimisticPage />} />
              <Route path="/action-state"  element={<ActionStatePage />} />
              <Route path="/form-status"   element={<FormStatusPage />} />
              <Route path="/refs"          element={<RefsPage />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </BrowserRouter>
  );
}
