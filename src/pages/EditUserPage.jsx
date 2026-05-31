/**
 * EditUserPage.jsx — Edit Existing User
 *
 * REACT 19 FEATURES:
 * - useActionState (via UserForm)
 * - Form Actions (via UserForm)
 * - useFormStatus (via SubmitButton inside UserForm)
 *
 * DATA FLOW:
 *   EditUserPage
 *     ├── reads :id from URL params
 *     ├── fetches user by id (useEffect)
 *     └── renders UserForm with initialValues={user}
 *                        onSubmit={(data) => updateUser(id, data)}
 */

import { useState, useEffect } from 'react';
import { useParams, Link }     from 'react-router-dom';
import { getUserById, updateUser } from '../api/users';
import UserForm from '../components/UserForm';

export default function EditUserPage() {
  const { id } = useParams();
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    getUserById(id)
      .then(setUser)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner spinner-lg" />
          <p>Loading user…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="alert alert-error">
          ⚠️ {error}. <Link to="/users">← Back to users</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <title>Edit {user?.name} — React 19 Lab</title>

      <div className="page-header">
        <div className="feature-badge">🎯 useActionState · Form Actions</div>
        <h1>Edit User</h1>
        <p>Same <strong>UserForm</strong> component, different <code>onSubmit</code> function.
        This shows how Actions make forms composable — the form doesn't care about create vs. edit.</p>
      </div>

      {user && (
        <UserForm
          initialValues={user}
          onSubmit={(data) => updateUser(id, data)}
          submitLabel="💾 Save Changes"
        />
      )}
    </div>
  );
}
