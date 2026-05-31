/**
 * SubmitButton.jsx — Self-aware Submit Button
 *
 * ─── REACT 19 FEATURE: useFormStatus ────────────────────────────
 *
 * WHAT IT IS:
 *   useFormStatus() reads the pending state of the nearest parent <form>.
 *   It returns { pending, data, method, action }.
 *
 * PROBLEM IT SOLVES:
 *   Before React 19, if you wanted a submit button to be disabled while
 *   the form was submitting, you had to pass `isLoading` as a prop:
 *
 *   BEFORE:
 *     // Parent component
 *     const [loading, setLoading] = useState(false);
 *     <form onSubmit={...}>
 *       <SubmitButton loading={loading} />   ← prop drilling
 *     </form>
 *
 *     // SubmitButton
 *     function SubmitButton({ loading }) {
 *       return <button disabled={loading}>Submit</button>
 *     }
 *
 *   AFTER (React 19):
 *     // Parent component — NO loading state needed
 *     <form action={formAction}>
 *       <SubmitButton />   ← zero props needed
 *     </form>
 *
 *     // SubmitButton — reads form state itself
 *     function SubmitButton() {
 *       const { pending } = useFormStatus();
 *       return <button disabled={pending}>Submit</button>
 *     }
 *
 * RULES:
 *   1. Must be a CHILD of the <form> (not the same component that renders the form)
 *   2. Only works with React 19's form Actions (not legacy onSubmit handlers)
 *
 * PRODUCTION USE:
 *   Create one SubmitButton component in your design system.
 *   Use it in every form. Zero prop drilling for loading states.
 */

import { useFormStatus } from 'react-dom';  // ← from react-dom, not react!

export default function SubmitButton({ label = 'Submit' }) {
  // ✅ REACT 19: useFormStatus — reads parent form's pending state
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="btn btn-primary"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? (
        <>
          <span className="spinner" aria-hidden="true" />
          Saving…
        </>
      ) : (
        label
      )}
    </button>
  );
}
