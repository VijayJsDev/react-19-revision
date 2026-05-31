/**
 * UsersPage.jsx — User List with Optimistic Delete
 *
 * ─── REACT 19 FEATURES DEMONSTRATED ─────────────────────────────
 * 1. useOptimistic — instant delete feedback before API responds
 * 2. Actions — delete via useActionState in child component
 * 3. startTransition — wraps data re-fetch to keep UI responsive
 *
 * ─── DATA FLOW ───────────────────────────────────────────────────
 * UsersPage
 *   ├── fetches users on mount (useEffect)
 *   ├── passes users → UserTable
 *   │     └── useOptimistic (local optimistic state)
 *   │           └── UserRow
 *   │                 └── DeleteUserButton (useActionState)
 *   └── refreshes list after delete via onDeleted callback
 */

import { useState, useEffect, useOptimistic, startTransition } from 'react';
import { Link } from 'react-router-dom';
import { getUsers } from '../api/users';
import DeleteUserButton from '../components/DeleteUserButton';
import { getAvatarColor, getInitials } from '../App';

// ─── User Table with Optimistic Deletes ──────────────────────────
function UserTable({ users, onDeleted }) {
  /**
   * ✅ REACT 19: useOptimistic(state, updateFn)
   *
   * WHAT IT DOES:
   *   Creates an "optimistic" version of state that temporarily differs
   *   from the real state during an async operation.
   *
   * HOW IT WORKS:
   *   - optimisticUsers = the displayed list (may include pending changes)
   *   - addOptimistic(userId) = removes the user from the display IMMEDIATELY
   *   - When the real async operation settles:
   *     - Success: real state updates, optimistic state syncs
   *     - Error: optimistic state REVERTS to original automatically
   *
   * BEFORE React 19:
   *   const [localUsers, setLocalUsers] = useState(users);
   *   const handleDelete = (id) => {
   *     setLocalUsers(u => u.filter(u => u.id !== id)); // optimistic
   *     deleteUser(id).catch(() => setLocalUsers(users)); // revert on fail
   *   };
   *
   * AFTER React 19:
   *   const [optimisticUsers, removeOptimistic] = useOptimistic(users, (state, id) =>
   *     state.filter(u => u.id !== id)
   *   );
   *   // Call removeOptimistic(id) inside a startTransition — React handles the rest
   *
   * PRODUCTION USE:
   *   Use for ANY operation where you want instant feedback:
   *   - Like/unlike buttons, cart items, todo completion, etc.
   */
  const [optimisticUsers, removeOptimisticUser] = useOptimistic(
    users,
    (currentUsers, deletedId) =>
      currentUsers.map(u =>
        u.id === deletedId
          ? { ...u, _pending: true }    // mark as pending (faded in CSS)
          : u
      )
  );

  const handleDeleted = (deletedId) => {
    // Wrap in startTransition so React knows this is a non-urgent update
    startTransition(() => {
      removeOptimisticUser(deletedId);  // instant UI update
    });
    onDeleted(deletedId);               // tell parent to re-fetch
  };

  if (optimisticUsers.length === 0) {
    return (
      <div className="loading-state">
        <div style={{ fontSize: '3rem' }}>👤</div>
        <p>No users found. <Link to="/users/add">Add the first one!</Link></p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Department</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {optimisticUsers.map(user => (
            <tr
              key={user.id}
              className={user._pending ? 'optimistic-pending' : ''}
            >
              <td>
                <div className="flex items-center gap-2">
                  <div
                    className="avatar"
                    style={{ background: getAvatarColor(user.name) }}
                  >
                    {getInitials(user.name)}
                  </div>
                  <span style={{ fontWeight: 600 }}>{user.name}</span>
                </div>
              </td>
              <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
              <td><span className="role-badge">{user.role}</span></td>
              <td style={{ color: 'var(--text-secondary)' }}>{user.department}</td>
              <td>
                <span className={`status-badge ${user.status}`}>
                  {user.status}
                </span>
              </td>
              <td>
                <div className="flex gap-2">
                  <Link
                    to={`/users/${user.id}/edit`}
                    className="btn btn-ghost btn-sm"
                  >
                    ✏️ Edit
                  </Link>
                  <DeleteUserButton
                    userId={user.id}
                    userName={user.name}
                    onDeleted={handleDeleted}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadUsers = () => {
    setLoading(true);
    getUsers()
      .then(setUsers)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadUsers(); }, []);

  const handleDeleted = (deletedId) => {
    // Remove from real state (useOptimistic already handled the UI)
    setUsers(prev => prev.filter(u => u.id !== deletedId));
  };

  return (
    <div className="page-container">
      <title>User List — React 19 Lab</title>
      <meta name="description" content="User management with optimistic updates and React 19 Actions" />

      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <div className="feature-badge">⚡ useOptimistic · Actions · startTransition</div>
            <h1>User Management</h1>
            <p>Delete users with instant optimistic feedback. The row fades immediately, then disappears when the API confirms.</p>
          </div>
          <Link to="/users/add" className="btn btn-primary">
            ➕ Add User
          </Link>
        </div>
      </div>

      <div className="concept-box">
        <h4>📚 React 19 Concept: useOptimistic</h4>
        <p>
          Watch what happens when you click Delete: the row <em>instantly fades</em> (optimistic update),
          then disappears when the server confirms. If the server fails, the row reappears.
          This is <strong>useOptimistic</strong> — React 19's built-in optimistic UI primitive.
        </p>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner spinner-lg" />
          <p>Loading users…</p>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          ⚠️ {error} — Is json-server running? Run <code>npm run dev:api</code>
        </div>
      )}

      {!loading && !error && (
        <UserTable users={users} onDeleted={handleDeleted} />
      )}
    </div>
  );
}
