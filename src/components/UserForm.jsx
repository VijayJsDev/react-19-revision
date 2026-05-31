/**
 * UserForm.jsx — Shared Add/Edit Form Component
 *
 * ─── REACT 19 FEATURES DEMONSTRATED ─────────────────────────────
 *
 * 1. ACTIONS (form action prop)
 *    - The <form action={actionFn}> prop accepts an async function directly.
 *    - React 19 calls this function with a FormData object when the form submits.
 *    - No e.preventDefault() needed — React handles it.
 *
 *    BEFORE React 19:
 *      const handleSubmit = async (e) => {
 *        e.preventDefault();
 *        const data = new FormData(e.target);
 *        setLoading(true);
 *        try { await createUser(data); }
 *        catch(err) { setError(err.message); }
 *        finally { setLoading(false); }
 *      };
 *      <form onSubmit={handleSubmit}>
 *
 *    AFTER React 19:
 *      async function action(formData) { await createUser(formData); }
 *      <form action={action}>   ← React handles pending/error state via useActionState
 *
 * 2. useActionState
 *    - Wraps an async action and returns [state, dispatchAction, isPending]
 *    - Replaces: useState(loading) + useState(error) + useState(data) pattern
 *    - WHY: Consolidates async state into a single hook
 *
 * 3. useFormStatus (via SubmitButton child)
 *    - Inside a form, reads the parent form's pending status
 *    - WHY: Decouples the submit button from parent — no prop drilling
 *
 * PRODUCTION USE:
 *    useActionState is the primary pattern for ANY form that calls an API.
 *    Use it everywhere you would previously use useReducer + useEffect for forms.
 */

import { useActionState } from 'react';
import { useNavigate }    from 'react-router-dom';
import SubmitButton       from './SubmitButton';

// ─── Validation helper ─────────────────────────────────────────────
function validate(formData) {
  const errors = {};
  const name  = formData.get('name')?.trim();
  const email = formData.get('email')?.trim();
  const role  = formData.get('role');
  const dept  = formData.get('department')?.trim();

  if (!name || name.length < 2)           errors.name  = 'Name must be at least 2 characters';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address';
  if (!role)                              errors.role  = 'Please select a role';
  if (!dept || dept.length < 2)          errors.department = 'Department is required';

  return errors;
}

// ─── Component ────────────────────────────────────────────────────
export default function UserForm({ initialValues = {}, onSubmit, submitLabel = 'Save User' }) {
  const navigate = useNavigate();

  /**
   * ✅ useActionState(action, initialState)
   *
   * Returns:
   *   state   — the current state returned by the action (or initialState)
   *   action  — enhanced action function to pass to <form action={...}>
   *   pending — boolean, true while the action is running
   *
   * The action function receives (previousState, formData).
   * Whatever you return from it becomes the next `state`.
   *
   * This replaces the pattern:
   *   const [error, setError] = useState(null);
   *   const [success, setSuccess] = useState(false);
   *   const [loading, setLoading] = useState(false);
   */
  const [state, formAction, isPending] = useActionState(
    async (prevState, formData) => {
      // Step 1: Validate
      const validationErrors = validate(formData);
      if (Object.keys(validationErrors).length > 0) {
        return { errors: validationErrors, success: false };
      }

      // Step 2: Build user object from FormData
      const userData = {
        name:       formData.get('name').trim(),
        email:      formData.get('email').trim(),
        role:       formData.get('role'),
        department: formData.get('department').trim(),
      };

      // Step 3: Call the parent-provided submit handler (createUser / updateUser)
      try {
        await onSubmit(userData);
        // On success, navigate away (or return success state)
        navigate('/users');
        return { errors: {}, success: true };
      } catch (err) {
        return { errors: { form: err.message }, success: false };
      }
    },
    // Initial state — same shape as what the action returns
    { errors: {}, success: false }
  );

  // Destructure for convenience
  const { errors } = state;

  return (
    <div className="card">
      {/*
        ✅ REACT 19: <form action={formAction}>
        formAction is the enhanced action from useActionState.
        React calls it with a FormData object automatically.
        No onSubmit handler, no e.preventDefault() needed.
      */}
      <form action={formAction} noValidate>
        {/* Form-level error */}
        {errors.form && (
          <div className="alert alert-error mb-4">
            ⚠️ {errors.form}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"                         /* FormData key */
              type="text"
              className={`form-input ${errors.name ? 'error' : ''}`}
              defaultValue={initialValues.name || ''}
              placeholder="e.g. Alice Johnson"
              disabled={isPending}
            />
            {errors.name && <span className="form-error">⚠ {errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              defaultValue={initialValues.email || ''}
              placeholder="e.g. alice@company.com"
              disabled={isPending}
            />
            {errors.email && <span className="form-error">⚠ {errors.email}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              className={`form-select ${errors.role ? 'error' : ''}`}
              defaultValue={initialValues.role || ''}
              disabled={isPending}
            >
              <option value="">Select a role…</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Developer">Developer</option>
              <option value="Designer">Designer</option>
              <option value="Analyst">Analyst</option>
            </select>
            {errors.role && <span className="form-error">⚠ {errors.role}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="department">Department</label>
            <input
              id="department"
              name="department"
              type="text"
              className={`form-input ${errors.department ? 'error' : ''}`}
              defaultValue={initialValues.department || ''}
              placeholder="e.g. Engineering"
              disabled={isPending}
            />
            {errors.department && <span className="form-error">⚠ {errors.department}</span>}
          </div>
        </div>

        <div className="flex gap-4 mt-6">
          {/*
            SubmitButton uses useFormStatus internally to know if the
            parent form is pending — no prop drilling required!
          */}
          <SubmitButton label={submitLabel} />

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate('/users')}
            disabled={isPending}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
