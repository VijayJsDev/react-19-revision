/**
 * RefsPage.jsx — React 19 Ref Improvements
 *
 * ─── REACT 19 FEATURE: Ref as Prop ──────────────────────────────
 *
 * THE BIGGEST QOL IMPROVEMENT IN REACT 19:
 *   You can now pass `ref` as a regular prop to ANY component.
 *   No more forwardRef() wrapper!
 *
 * BEFORE REACT 19:
 *   // Had to wrap EVERY component that accepted a ref
 *   const MyInput = forwardRef((props, ref) => {
 *     return <input ref={ref} {...props} />;
 *   });
 *   // Usage:
 *   const inputRef = useRef(null);
 *   <MyInput ref={inputRef} />
 *
 *   PROBLEMS WITH forwardRef:
 *   - Boilerplate on every component
 *   - Breaks TypeScript inference
 *   - Components look different from "normal" ones
 *   - Easy to forget, causing silent failures
 *
 * AFTER REACT 19:
 *   function MyInput({ ref, ...props }) {    // ref is just a prop!
 *     return <input ref={ref} {...props} />;
 *   }
 *   // Usage — exactly the same as before:
 *   const inputRef = useRef(null);
 *   <MyInput ref={inputRef} />
 *
 *   WHY IT WORKS:
 *   React 19 no longer treats `ref` as special in function components.
 *   It's just another prop that happens to be named "ref".
 *   Class components still use the old forwardRef pattern.
 *
 * ─── REACT 19 FEATURE: Ref Callback Cleanup ─────────────────────
 *
 *   Ref callbacks can now return a cleanup function, similar to useEffect.
 *   This runs when the element is removed from the DOM.
 *
 *   BEFORE:
 *     ref={(node) => {
 *       if (node) { /* setup *\/ }
 *       // No cleanup possible
 *     }}
 *
 *   AFTER React 19:
 *     ref={(node) => {
 *       const observer = new ResizeObserver(...);
 *       observer.observe(node);
 *       return () => observer.disconnect();  // ← cleanup!
 *     }}
 *
 * PRODUCTION USE:
 *   - Design system components (Input, Button, Select) — pass ref naturally
 *   - Third-party library integration (e.g., chart.js mounted on a div)
 *   - Focus management in modals
 *   - Integrating imperative DOM APIs
 */

import { useRef, useState, useEffect, useCallback } from 'react';

// ─── Demo 1: ref as prop (no forwardRef needed) ───────────────────

/**
 * ✅ REACT 19: ref is just a prop!
 * No forwardRef wrapper. No HOC. Just destructure ref from props.
 */
function FocusableInput({ ref, label, helperText, ...props }) {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <input ref={ref} className="form-input" {...props} />
      {helperText && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{helperText}</span>}
    </div>
  );
}

function AutoFocusDemo() {
  const nameRef    = useRef(null);
  const emailRef   = useRef(null);
  const [log, setLog] = useState([]);

  const addLog = (msg) => setLog(prev => [msg, ...prev].slice(0, 5));

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>📌 Ref as Prop (no forwardRef!)</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
        <code>FocusableInput</code> accepts <code>ref</code> as a regular prop. No <code>forwardRef</code> wrapper in its source.
      </p>

      {/* ✅ Pass ref directly — React 19 handles it */}
      <FocusableInput
        ref={nameRef}
        label="Name"
        placeholder="Type something…"
        helperText="Click a button to focus programmatically"
      />
      <FocusableInput
        ref={emailRef}
        label="Email"
        type="email"
        placeholder="email@example.com"
      />

      <div className="flex gap-2 mt-4">
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            nameRef.current?.focus();
            addLog('→ Focused Name input via ref.current.focus()');
          }}
        >
          Focus Name
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            emailRef.current?.focus();
            emailRef.current?.select?.();
            addLog('→ Focused + selected Email input');
          }}
        >
          Focus Email
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            const val = nameRef.current?.value;
            addLog(`→ nameRef.current.value = "${val}"`);
          }}
        >
          Read Value
        </button>
      </div>

      {log.length > 0 && (
        <div style={{
          marginTop: '1rem', padding: '0.75rem', borderRadius: '8px',
          background: 'var(--bg-primary)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
        }}>
          {log.map((entry, i) => (
            <div key={i} style={{ color: i === 0 ? 'var(--accent-secondary)' : 'var(--text-muted)' }}>
              {entry}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Demo 2: Ref callback with cleanup ────────────────────────────
function ResizeObserverDemo() {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isVisible, setIsVisible] = useState(true);

  /**
   * ✅ REACT 19: Ref callback returns a cleanup function.
   * The cleanup runs when the element is removed from the DOM (like useEffect).
   *
   * Before React 19: you'd use a separate useEffect to attach/detach observers.
   * Now: co-locate setup and cleanup in the ref callback itself.
   */
  const measuredRef = useCallback((node) => {
    if (!node) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setDimensions({ width: Math.round(width), height: Math.round(height) });
    });

    observer.observe(node);

    // ✅ React 19: return cleanup function from ref callback
    return () => {
      observer.disconnect();
      console.log('ResizeObserver disconnected (ref cleanup ran)');
    };
  }, []);

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>🔄 Ref Callback Cleanup</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        This box uses a <strong>ref callback that returns a cleanup function</strong>.
        A ResizeObserver is attached on mount and disconnected on unmount.
        Resize your browser or toggle the box.
      </p>

      <div className="flex gap-2 mb-4">
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setIsVisible(v => !v)}
        >
          {isVisible ? 'Unmount Box (cleanup runs)' : 'Mount Box'}
        </button>
        <div style={{
          marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center',
        }}>
          {isVisible ? `${dimensions.width}px × ${dimensions.height}px` : 'unmounted'}
        </div>
      </div>

      {isVisible && (
        <div
          ref={measuredRef}
          style={{
            background: 'linear-gradient(135deg, rgba(108,99,255,0.1), rgba(72,209,204,0.1))',
            border: '2px dashed var(--border-subtle)',
            borderRadius: '12px',
            padding: '2rem',
            textAlign: 'center',
            resize: 'both',
            overflow: 'auto',
            minHeight: '100px',
            minWidth: '200px',
          }}
        >
          <p style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
            {dimensions.width}px × {dimensions.height}px
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Drag the corner to resize →
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Demo 3: useRef for non-DOM values ────────────────────────────
function TimerDemo() {
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);   // ← storing interval ID, not a DOM node

  /**
   * useRef is not just for DOM refs.
   * Use it for any mutable value that should NOT trigger re-renders:
   * - Timer IDs
   * - Previous values (usePrevious pattern)
   * - Accumulated values between renders
   * - Instance variables (mutable but stable)
   */
  const prevCount = useRef(0);
  useEffect(() => { prevCount.current = count; });

  const start = () => {
    if (intervalRef.current) return;
    setRunning(true);
    intervalRef.current = setInterval(() => setCount(c => c + 1), 100);
  };

  const stop = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRunning(false);
  };

  const reset = () => { stop(); setCount(0); };

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.25rem', fontSize: '1rem' }}>⏱️ useRef for Mutable Values</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
        <code>intervalRef</code> stores the timer ID without causing re-renders.
        <code>prevCount.current</code> tracks the previous value — the classic "usePrevious" pattern.
      </p>

      <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
        <div style={{
          fontSize: '3.5rem', fontWeight: 800, fontFamily: 'var(--font-mono)',
          background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent', backgroundClip: 'text',
        }}>
          {(count / 10).toFixed(1)}s
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Previous: {(prevCount.current / 10).toFixed(1)}s
          · intervalRef = {intervalRef.current ? `ID#${intervalRef.current}` : 'null'}
        </div>
      </div>

      <div className="flex gap-2 justify-between">
        <button className="btn btn-primary btn-sm" onClick={start} disabled={running}>▶ Start</button>
        <button className="btn btn-danger btn-sm" onClick={stop} disabled={!running}>⏸ Stop</button>
        <button className="btn btn-ghost btn-sm" onClick={reset}>↺ Reset</button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function RefsPage() {
  return (
    <div className="page-container">
      <title>Ref Improvements — React 19 Lab</title>

      <div className="page-header">
        <div className="feature-badge">📌 Ref as Prop · Ref Cleanup</div>
        <h1>Ref Improvements</h1>
        <p>
          React 19 eliminates <code>forwardRef</code> and adds cleanup functions to ref callbacks.
        </p>
      </div>

      <div className="concept-box">
        <h4>📚 React 19 Concept: Ref as Prop</h4>
        <p>
          In React 19, function components receive <code>ref</code> as a regular prop.
          <code>forwardRef()</code> is now a legacy API — it still works but is not needed.
          Additionally, ref callbacks can return cleanup functions, enabling co-located setup/teardown.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <AutoFocusDemo />
        <ResizeObserverDemo />
        <TimerDemo />
      </div>
    </div>
  );
}
