/**
 * ActionStatePage.jsx — Dedicated useActionState Showcase
 *
 * ─── REACT 19 FEATURE: useActionState ────────────────────────────
 *
 * DEFINITION:
 *   const [state, action, isPending] = useActionState(actionFn, initialState, permalink?)
 *
 *   - actionFn: async (prevState, formData) => nextState
 *   - initialState: the starting value of state
 *   - Returns: [currentState, wrappedAction, isPending]
 *
 * PROBLEM IT SOLVES:
 *   Every async form in React pre-19 needed this boilerplate:
 *
 *   BEFORE:
 *     const [data, setData] = useState(null);
 *     const [error, setError] = useState(null);
 *     const [loading, setLoading] = useState(false);
 *
 *     const handleSubmit = async (e) => {
 *       e.preventDefault();
 *       setLoading(true);
 *       setError(null);
 *       try {
 *         const result = await someApi(formValues);
 *         setData(result);
 *       } catch (err) {
 *         setError(err.message);
 *       } finally {
 *         setLoading(false);
 *       }
 *     };
 *
 *   That's 3 state variables + try/catch + e.preventDefault() for EVERY form!
 *
 *   AFTER (React 19):
 *     const [state, action, isPending] = useActionState(
 *       async (prev, formData) => {
 *         try {
 *           const result = await someApi(formData.get('value'));
 *           return { data: result, error: null };
 *         } catch(err) {
 *           return { data: null, error: err.message };
 *         }
 *       },
 *       { data: null, error: null }
 *     );
 *     <form action={action}>...</form>
 *
 * KEY INSIGHT:
 *   The action function receives the PREVIOUS state as first argument.
 *   This enables patterns like:
 *   - Accumulating results (retry counts, pagination)
 *   - Progressive enhancement (returning different states per attempt)
 *
 * IMPORTANT:
 *   - useActionState is from 'react' (not react-dom)
 *   - The action must be passed to <form action={...}> or a button's formAction
 *   - isPending becomes true during the async call automatically
 *
 * PRODUCTION USE:
 *   - Search forms with server filtering
 *   - Checkout flows with multi-step validation
 *   - Authentication forms (login/signup)
 *   - Any form that calls an API
 */

import { useActionState } from 'react';

// ─── Demo 1: Basic counter action ─────────────────────────────────
function CounterDemo() {
  /**
   * Most basic useActionState example:
   * Action just increments/decrements a counter.
   * Note: no async here — actions can be sync or async!
   */
  const [count, counterAction, isPending] = useActionState(
    (prevCount, formData) => {
      const delta = parseInt(formData.get('delta'));
      return prevCount + delta;
    },
    0
  );

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>🔢 Sync Action (counter)</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        Actions can be sync too. The same <code>useActionState</code> pattern works.
      </p>
      <div style={{ fontSize: '3rem', fontWeight: 800, textAlign: 'center', marginBottom: '1rem',
        background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        backgroundClip: 'text' }}>
        {count}
      </div>
      <div className="flex gap-2 justify-between">
        <form action={counterAction} style={{ flex: 1 }}>
          <input type="hidden" name="delta" value="-1" />
          <button type="submit" className="btn btn-ghost w-full" disabled={isPending}>− Decrement</button>
        </form>
        <form action={counterAction} style={{ flex: 1 }}>
          <input type="hidden" name="delta" value="1" />
          <button type="submit" className="btn btn-primary w-full" disabled={isPending}>+ Increment</button>
        </form>
      </div>
    </div>
  );
}

// ─── Demo 2: Async search with previous state access ──────────────
const MOCK_USERS = [
  { id: 1, name: 'Alice Johnson', role: 'Admin' },
  { id: 2, name: 'Bob Martinez',  role: 'Developer' },
  { id: 3, name: 'Carol White',   role: 'Designer' },
  { id: 4, name: 'David Kim',     role: 'Manager' },
  { id: 5, name: 'Eva Chen',      role: 'Developer' },
];

function SearchDemo() {
  /**
   * This action receives prevState as first arg.
   * We use it to carry the previous results while loading (avoids flash).
   */
  const [state, searchAction, isPending] = useActionState(
    async (prevState, formData) => {
      const query = formData.get('query')?.toLowerCase().trim();
      if (!query) return { results: MOCK_USERS, query: '', attempts: 0 };

      // Simulate network delay
      await new Promise(r => setTimeout(r, 800));

      const results = MOCK_USERS.filter(
        u => u.name.toLowerCase().includes(query) ||
             u.role.toLowerCase().includes(query)
      );

      return {
        results,
        query,
        attempts: (prevState?.attempts || 0) + 1,  // ← using prevState!
      };
    },
    { results: MOCK_USERS, query: '', attempts: 0 }
  );

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>🔍 Async Search (prev state pattern)</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        Notice how <code>attempts</code> increments each search — that's the <strong>prevState</strong> argument in action.
        Previous results stay visible while loading (no flash to empty).
      </p>

      <form action={searchAction} className="flex gap-2 mb-4">
        <input
          name="query"
          type="text"
          className="form-input"
          placeholder="Search by name or role…"
          disabled={isPending}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={isPending}>
          {isPending ? <span className="spinner" /> : '🔍'}
        </button>
      </form>

      {state.query && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Results for "<strong style={{ color: 'var(--accent-primary)' }}>{state.query}</strong>"
          · {state.results.length} found · Search #{state.attempts}
          {isPending && ' · searching…'}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {state.results.map(user => (
          <div key={user.id} style={{
            padding: '0.6rem 1rem',
            borderRadius: '8px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-card)',
            display: 'flex',
            justifyContent: 'space-between',
            opacity: isPending ? 0.5 : 1,
            transition: 'opacity 0.2s',
          }}>
            <span style={{ fontWeight: 500 }}>{user.name}</span>
            <span className="role-badge">{user.role}</span>
          </div>
        ))}
        {state.results.length === 0 && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
            No users found matching "{state.query}"
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Demo 3: Multi-step form with state accumulation ─────────────
function MultiStepDemo() {
  const [state, nextStep, isPending] = useActionState(
    async (prevState, formData) => {
      await new Promise(r => setTimeout(r, 500));
      const step = prevState.step;

      if (step === 1) {
        return {
          step: 2,
          name: formData.get('name'),
          error: !formData.get('name') ? 'Name is required' : null,
          ...(formData.get('name') ? { step: 2 } : { step: 1 }),
        };
      }

      if (step === 2) {
        return {
          step: 3,
          name: prevState.name,           // ← carry from prev state
          email: formData.get('email'),
          error: !formData.get('email') ? 'Email required' : null,
          ...(formData.get('email') ? { step: 3 } : { step: 2 }),
        };
      }

      return { step: 1, name: '', email: '', complete: false };
    },
    { step: 1, name: '', email: '', complete: false, error: null }
  );

  const STEPS = ['Name', 'Email', 'Complete'];
  const isComplete = state.step === 3;

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>🪜 Multi-Step Form (state accumulation)</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
        Each step <strong>returns the full next state</strong>. Data from step 1 is carried into step 2 via <code>prevState</code>.
      </p>

      {/* Step indicators */}
      <div className="flex gap-2 mb-4">
        {STEPS.map((label, i) => (
          <div key={label} style={{
            flex: 1, padding: '0.4rem', borderRadius: '6px', textAlign: 'center',
            fontSize: '0.75rem', fontWeight: 600,
            background: state.step > i + 1 || isComplete ? 'rgba(45,212,191,0.15)' : state.step === i + 1 ? 'rgba(108,99,255,0.15)' : 'var(--bg-primary)',
            color: state.step > i + 1 || isComplete ? 'var(--accent-success)' : state.step === i + 1 ? 'var(--accent-primary)' : 'var(--text-muted)',
            border: `1px solid ${state.step === i + 1 ? 'var(--accent-primary)' : 'var(--border-card)'}`,
          }}>
            {state.step > i + 1 ? '✓' : i + 1}. {label}
          </div>
        ))}
      </div>

      {state.error && <div className="alert alert-error mb-4">⚠️ {state.error}</div>}

      {!isComplete && (
        <form action={nextStep}>
          {state.step === 1 && (
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input name="name" type="text" className="form-input" placeholder="e.g. Alice Johnson" disabled={isPending} />
            </div>
          )}
          {state.step === 2 && (
            <>
              <p style={{ color: 'var(--accent-success)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                ✓ Hello, {state.name}! Now enter your email.
              </p>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input name="email" type="email" className="form-input" placeholder="e.g. alice@example.com" disabled={isPending} />
              </div>
            </>
          )}
          <button type="submit" className="btn btn-primary" disabled={isPending}>
            {isPending ? <><span className="spinner" /> Processing…</> : state.step === 2 ? '✅ Complete' : 'Next →'}
          </button>
        </form>
      )}

      {isComplete && (
        <div className="alert alert-success">
          <div>
            <p style={{ fontWeight: 600 }}>🎉 Complete!</p>
            <p>Name: {state.name} · Email: {state.email}</p>
            <p style={{ fontSize: '0.75rem', opacity: 0.8 }}>Data was accumulated across steps via prevState.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function ActionStatePage() {
  return (
    <div className="page-container">
      <title>useActionState — React 19 Lab</title>

      <div className="page-header">
        <div className="feature-badge">🎯 useActionState</div>
        <h1>useActionState</h1>
        <p>
          The single most impactful React 19 hook. Three interactive demos showing sync, async, and multi-step patterns.
        </p>
      </div>

      <div className="concept-box">
        <h4>📚 React 19 Concept: useActionState</h4>
        <p>
          <code>const [state, action, isPending] = useActionState(fn, initialState)</code><br /><br />
          The action function receives <strong>(prevState, formData)</strong>. Whatever you return becomes the new state.
          React tracks <code>isPending</code> automatically. No manual loading state needed.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        <CounterDemo />
        <MultiStepDemo />
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <SearchDemo />
      </div>
    </div>
  );
}
