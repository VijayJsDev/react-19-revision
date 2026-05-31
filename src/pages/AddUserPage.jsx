/**
 * AddUserPage.jsx — Create New User
 *
 * REACT 19 FEATURES:
 * - useActionState (via UserForm)
 * - Form Actions (via UserForm)
 * - useFormStatus (via SubmitButton inside UserForm)
 * - Native <title> metadata
 *
 * WHY THIS FILE EXISTS:
 *   Thin page wrapper — keeps routing concerns out of the form component.
 *   UserForm handles ALL React 19 form features internally.
 *
 * DATA FLOW:
 *   AddUserPage → passes onSubmit={createUser} → UserForm
 *   UserForm → useActionState(async action) → calls onSubmit(userData)
 *   On success → navigate('/users')
 */

import { createUser } from '../api/users';
import UserForm from '../components/UserForm';

export default function AddUserPage() {
  return (
    <div className="page-container">
      <title>Add User — React 19 Lab</title>

      <div className="page-header">
        <div className="feature-badge">🎯 useActionState · Form Actions · useFormStatus</div>
        <h1>Add New User</h1>
        <p>
          This form uses <strong>React 19 Actions</strong> — the &lt;form&gt; has an <code>action</code> prop
          (async function) instead of <code>onSubmit</code>. State, loading, and errors are
          managed by <strong>useActionState</strong>.
        </p>
      </div>

      <div className="concept-box">
        <h4>📚 React 19 Concept: Form Actions</h4>
        <p>
          Notice there is no <code>e.preventDefault()</code> anywhere. No <code>useState</code> for loading.
          The form's <code>action</code> prop receives an async function — React 19 calls it with
          a <code>FormData</code> object. <strong>useActionState</strong> wraps that function and gives
          you <code>state</code>, <code>actionFn</code>, and <code>isPending</code> in a single line.
          The submit button uses <strong>useFormStatus</strong> to disable itself during submission
          — without any prop drilling.
        </p>
      </div>

      {/* UserForm contains all the React 19 magic — see UserForm.jsx */}
      <UserForm
        onSubmit={createUser}
        submitLabel="✅ Create User"
      />
    </div>
  );
}
