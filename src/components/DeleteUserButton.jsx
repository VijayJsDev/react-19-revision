/**
 * DeleteUserButton.jsx — Delete Action with Confirmation
 *
 * ─── REACT 19 FEATURE: Actions via startTransition ───────────────
 *
 * WHAT IS AN "ACTION" IN REACT 19?
 *   Any async function passed to:
 *   - <form action={fn}>
 *   - useActionState(fn, initialState)
 *   - startTransition(async () => { ... })
 *
 *   React 19 treats these specially:
 *   - Automatically manages pending state during the async call
 *   - Batches state updates that happen AFTER the await
 *   - Connects to Suspense boundaries
 *
 * BEFORE REACT 19 (delete button pattern):
 *   const [deleting, setDeleting] = useState(false);
 *   const handleDelete = async () => {
 *     if (!confirm('Delete?')) return;
 *     setDeleting(true);
 *     try {
 *       await deleteUser(id);
 *       onDeleted(id);
 *     } catch(e) { setError(e.message); }
 *     finally { setDeleting(false); }
 *   };
 *
 * AFTER REACT 19:
 *   const [state, deleteAction, isPending] = useActionState(async (_, formData) => {
 *     await deleteUser(formData.get('id'));
 *     onDeleted(id);
 *   }, null);
 *
 * PRODUCTION USE:
 *   Use useActionState even for non-form mutations like delete.
 *   You get pending + error state for free.
 */

import { useActionState } from 'react';
import { useFormStatus }  from 'react-dom';
import { deleteUser }     from '../api/users';

// Inner button reads form status (must be inside the form)
function DeleteConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-danger btn-sm" disabled={pending}>
      {pending ? <><span className="spinner" /> Deleting…</> : '🗑 Delete'}
    </button>
  );
}

export default function DeleteUserButton({ userId, userName, onDeleted }) {
  const [error, deleteAction, isPending] = useActionState(
    async (prevError, formData) => {
      const id = formData.get('userId');
      try {
        await deleteUser(id);
        onDeleted(id);                // Tell parent to remove from list
        return null;
      } catch (err) {
        return err.message;
      }
    },
    null                              // initial state = no error
  );

  return (
    <div>
      {error && <p style={{ color: 'var(--accent-danger)', fontSize: '0.75rem' }}>{error}</p>}

      {/*
        ✅ REACT 19: <form action={deleteAction}>
        Hidden input carries the userId into the FormData.
        No onClick handler, no e.preventDefault().
      */}
      <form
        action={deleteAction}
        onSubmit={(e) => {
          // Native browser confirm — in production replace with a modal
          if (!window.confirm(`Delete "${userName}"? This cannot be undone.`)) {
            e.preventDefault();
          }
        }}
      >
        <input type="hidden" name="userId" value={userId} />
        <DeleteConfirmButton />
      </form>
    </div>
  );
}
