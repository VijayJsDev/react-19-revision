/**
 * FormStatusPage.jsx — Dedicated useFormStatus Showcase
 *
 * ─── REACT 19 FEATURE: useFormStatus ────────────────────────────
 *
 * DEFINITION:
 *   import { useFormStatus } from 'react-dom';
 *   const { pending, data, method, action } = useFormStatus();
 *
 * WHAT EACH PROPERTY MEANS:
 *   pending — true while the form's action is executing
 *   data    — the FormData that was submitted
 *   method  — 'get' | 'post'
 *   action  — reference to the action function
 *
 * CRITICAL RULE:
 *   useFormStatus MUST be called in a component that is a DESCENDANT
 *   of the <form>. It CANNOT be called in the same component that renders the form.
 *
 *   ✅ Correct:
 *     function MyForm() {
 *       return <form action={action}><SubmitButton /></form>
 *     }
 *     function SubmitButton() {
 *       const { pending } = useFormStatus();   ← inside form's child
 *       return <button disabled={pending}>Submit</button>
 *     }
 *
 *   ❌ Wrong:
 *     function MyForm() {
 *       const { pending } = useFormStatus();   ← can't be here!
 *       return <form action={action}><button disabled={pending}>Submit</button></form>
 *     }
 *
 * WHY THIS MATTERS IN PRODUCTION:
 *   In a design system, your Button component can be completely self-aware.
 *   Any time it's placed inside a <form action={...}>, it automatically
 *   becomes a loading button — zero configuration, zero prop drilling.
 */

import { useFormStatus } from 'react-dom';
import { useActionState } from 'react';

// ─── Various form-aware components ────────────────────────────────

/** Self-aware submit button */
function SmartButton({ children, variant = 'primary' }) {
  const { pending, data } = useFormStatus();
  return (
    <button
      type="submit"
      className={`btn btn-${variant}`}
      disabled={pending}
      style={{ minWidth: '140px' }}
    >
      {pending ? (
        <><span className="spinner" /> Processing…</>
      ) : children}
    </button>
  );
}

/** Self-aware input that disables during submission */
function SmartInput({ name, label, type = 'text', placeholder }) {
  const { pending } = useFormStatus();
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        name={name}
        type={type}
        className="form-input"
        placeholder={placeholder}
        disabled={pending}
        style={{ opacity: pending ? 0.6 : 1 }}
      />
    </div>
  );
}

/** Status indicator that shows what's being submitted */
function SubmissionStatus() {
  const { pending, data } = useFormStatus();
  if (!pending) return null;

  return (
    <div className="alert alert-info" style={{ fontSize: '0.8rem' }}>
      <span className="spinner" style={{ width: '14px', height: '14px', borderTopColor: 'var(--accent-info)' }} />
      <div>
        <strong>Submitting…</strong>
        {data && (
          <div>Sending: <code>{data.get('email') || data.get('username')}</code></div>
        )}
      </div>
    </div>
  );
}

/** Progress bar that fills during pending */
function ProgressIndicator() {
  const { pending } = useFormStatus();
  return (
    <div style={{
      height: '3px',
      background: 'var(--border-card)',
      borderRadius: '2px',
      overflow: 'hidden',
      marginBottom: '1rem',
    }}>
      <div style={{
        height: '100%',
        background: 'var(--gradient-primary)',
        width: pending ? '100%' : '0%',
        transition: pending ? 'width 1s ease' : 'width 0.1s ease',
        borderRadius: '2px',
      }} />
    </div>
  );
}

// ─── Demo 1: Login form ───────────────────────────────────────────
function LoginDemo() {
  const [state, loginAction, isPending] = useActionState(
    async (_, formData) => {
      await new Promise(r => setTimeout(r, 2000));  // 2s simulated request
      const email = formData.get('email');
      if (email.includes('error')) return { error: 'Invalid credentials', success: false };
      return { error: null, success: true, email };
    },
    { error: null, success: false }
  );

  if (state.success) {
    return (
      <div className="card">
        <div className="alert alert-success">
          ✅ Logged in as <strong>{state.email}</strong>!
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>🔐 Login Form</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
        All children are self-aware. Submit and watch them disable/update simultaneously without any props.
      </p>

      {/*
        All these components AUTOMATICALLY know the form's pending state.
        No props, no context, no Redux.
      */}
      <form action={loginAction}>
        <ProgressIndicator />
        <SubmissionStatus />
        {state.error && (
          <div className="alert alert-error mb-4">⚠️ {state.error}</div>
        )}
        <SmartInput name="email" label="Email" type="email" placeholder="try 'error@example.com' to fail" />
        <SmartInput name="password" label="Password" type="password" placeholder="any password" />
        <SmartButton>Sign In</SmartButton>
      </form>
    </div>
  );
}

// ─── Demo 2: Side-by-side comparison ──────────────────────────────
function ComparisonDemo() {
  const [oldWay, setOldWay] = useActionState(
    async (_, formData) => {
      await new Promise(r => setTimeout(r, 1500));
      return formData.get('q');
    }, ''
  );

  return (
    <div className="card">
      <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>⚖️ Before vs After React 19</h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Before */}
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-danger)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            ❌ Before React 19
          </div>
          <div className="code-block">
            <code>{`// Parent must pass loading down
const [loading, setLoading] 
  = useState(false);

// 5 levels deep...
<Form loading={loading}>
  <SubmitButton 
    loading={loading}  // 🤮
  />
</Form>`}</code>
          </div>
        </div>

        {/* After */}
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-success)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            ✅ React 19
          </div>
          <div className="code-block">
            <code>{`// SubmitButton just works!
function SubmitButton() {
  const { pending } 
    = useFormStatus();
  return (
    <button disabled={pending}>
      Submit
    </button>
  );
}`}</code>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-primary)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        💡 <strong>The key insight:</strong> useFormStatus reads a React context that React 19 automatically provides to all children of a form with an action. This is "implicit prop passing" — elegant and zero-overhead.
      </div>
    </div>
  );
}

// ─── Demo 3: useFormStatus data property ─────────────────────────
function DataPropertyDemo() {
  function FieldPreviewer() {
    const { pending, data } = useFormStatus();
    if (!pending || !data) return null;
    return (
      <div style={{ fontSize: '0.75rem', color: 'var(--accent-info)', padding: '0.5rem 0' }}>
        Sending: name="{data.get('name')}", role="{data.get('role')}"
      </div>
    );
  }

  const [result, submitAction] = useActionState(
    async (_, formData) => {
      await new Promise(r => setTimeout(r, 1500));
      return { name: formData.get('name'), role: formData.get('role') };
    },
    null
  );

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>🗂️ The <code>data</code> property</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        <code>useFormStatus().data</code> gives you the FormData being submitted. 
        Useful for showing "Sending as {name}…" feedback.
      </p>

      <form action={submitAction}>
        <div className="form-row">
          <SmartInput name="name" label="Name" placeholder="Your name" />
          <div className="form-group">
            <label className="form-label">Role</label>
            <select name="role" className="form-select">
              <option value="Admin">Admin</option>
              <option value="Developer">Developer</option>
              <option value="Designer">Designer</option>
            </select>
          </div>
        </div>
        <FieldPreviewer />
        <SmartButton>Submit Profile</SmartButton>
      </form>

      {result && (
        <div className="alert alert-success mt-4">
          ✅ Saved: {result.name} ({result.role})
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function FormStatusPage() {
  return (
    <div className="page-container">
      <title>useFormStatus — React 19 Lab</title>

      <div className="page-header">
        <div className="feature-badge">📋 useFormStatus</div>
        <h1>useFormStatus</h1>
        <p>
          Form children that are self-aware. No prop drilling for loading states — ever again.
        </p>
      </div>

      <div className="concept-box">
        <h4>📚 React 19 Concept: useFormStatus</h4>
        <p>
          <code>import {'{ useFormStatus }'} from 'react-dom'</code> — note it's from <strong>react-dom</strong>, not react!
          It must be called inside a component that is a <strong>child</strong> of the form, not the form itself.
          Returns <code>{'{ pending, data, method, action }'}</code>.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <LoginDemo />
        <ComparisonDemo />
        <DataPropertyDemo />
      </div>
    </div>
  );
}
