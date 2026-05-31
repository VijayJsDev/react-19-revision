/**
 * DashboardPage.jsx — Landing / Overview Page
 *
 * REACT 19 FEATURES:
 * 1. Native <title> and <meta> metadata hoisting
 * 2. use() hook pattern (via async data loading)
 *
 * WHY THIS PAGE EXISTS:
 *   Shows aggregate stats. Demonstrates React 19 metadata support
 *   without any third-party library.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUsers } from '../api/users';

const FEATURE_CARDS = [
  {
    icon: '🎯', title: 'useActionState', path: '/action-state',
    desc: 'Replaces useState + useEffect for async form state. One hook gives you state, action, and isPending.',
    badge: 'NEW in React 19',
  },
  {
    icon: '⚡', title: 'useOptimistic', path: '/optimistic',
    desc: 'Show instant UI updates before the server responds. Rolls back automatically on error.',
    badge: 'NEW in React 19',
  },
  {
    icon: '📋', title: 'useFormStatus', path: '/form-status',
    desc: 'Any child inside a <form> can read its pending state. Zero prop drilling for loading states.',
    badge: 'NEW in React 19',
  },
  {
    icon: '📌', title: 'Ref Improvements', path: '/refs',
    desc: 'Refs are now props — no forwardRef() wrapper needed. Cleanup functions supported.',
    badge: 'NEW in React 19',
  },
  {
    icon: '👥', title: 'User Management', path: '/users',
    desc: 'Full CRUD — list, add, edit, delete with optimistic updates and form validation.',
    badge: 'Project Feature',
  },
  {
    icon: '📝', title: 'Add User', path: '/users/add',
    desc: 'Form Actions in action — submit a form without onSubmit or e.preventDefault().',
    badge: 'Project Feature',
  },
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getUsers().then(users => {
      setStats({
        total:    users.length,
        active:   users.filter(u => u.status === 'active').length,
        inactive: users.filter(u => u.status === 'inactive').length,
        roles:    [...new Set(users.map(u => u.role))].length,
      });
    }).catch(() => setStats({ total: 0, active: 0, inactive: 0, roles: 0 }));
  }, []);

  return (
    <div className="page-container">
      {/*
        ✅ REACT 19: Native <title> and <meta> support
        Before React 19: needed react-helmet or document.title = '...'
        Now: Just render these tags anywhere in your component tree.
        React 19 hoists them to <head> automatically.

        PRODUCTION USE: Add to every page component for SEO.
      */}
      <title>Dashboard — React 19 Learning Lab</title>
      <meta name="description" content="Hands-on React 19 features: Actions, useActionState, useOptimistic, useFormStatus, Ref improvements" />

      <div className="page-header">
        <div className="feature-badge">⚛️ React 19.2.6 · Learning Lab</div>
        <h1>Welcome to React 19 Lab</h1>
        <p>A hands-on project covering every major React 19 feature with real examples, comments, and learning notes.</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active</div>
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #2dd4bf, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{stats.active}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Inactive</div>
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #ff6b6b, #ff4757)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{stats.inactive}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Unique Roles</div>
            <div className="stat-value">{stats.roles}</div>
          </div>
        </div>
      )}

      {/* Feature Grid */}
      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--text-secondary)' }}>
        React 19 Features to Explore
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
        {FEATURE_CARDS.map(({ icon, title, path, desc, badge }) => (
          <Link
            key={path}
            to={path}
            style={{ textDecoration: 'none' }}
          >
            <div className="card" style={{ height: '100%', cursor: 'pointer' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{icon}</div>
              <div style={{
                display: 'inline-block',
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: badge.includes('NEW') ? 'var(--accent-secondary)' : 'var(--accent-primary)',
                background: badge.includes('NEW') ? 'rgba(72,209,204,0.1)' : 'rgba(108,99,255,0.1)',
                padding: '2px 8px',
                borderRadius: '999px',
                marginBottom: '0.5rem',
              }}>{badge}</div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* React 19 quick reference */}
      <div className="concept-box mt-6">
        <h4>🚀 What's New in React 19</h4>
        <p>
          <strong>Actions</strong> — async functions as form/button handlers. 
          <strong> useActionState</strong> — consolidated async state hook. 
          <strong> useOptimistic</strong> — instant optimistic UI updates. 
          <strong> useFormStatus</strong> — form state without prop drilling. 
          <strong> Ref as prop</strong> — no forwardRef needed. 
          <strong> Native metadata</strong> — &lt;title&gt; and &lt;meta&gt; just work.
        </p>
      </div>
    </div>
  );
}
