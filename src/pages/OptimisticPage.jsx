/**
 * OptimisticPage.jsx — Dedicated useOptimistic Showcase
 *
 * ─── REACT 19 FEATURE: useOptimistic ────────────────────────────
 *
 * DEFINITION:
 *   useOptimistic(state, updateFn) returns [optimisticState, addOptimistic]
 *
 *   - optimisticState: the displayed state (includes pending changes)
 *   - addOptimistic(value): triggers the updateFn to compute new optimistic state
 *   - When the real async operation completes, optimistic state syncs automatically
 *   - If async operation FAILS, optimistic state REVERTS automatically
 *
 * PROBLEM IT SOLVES:
 *   Modern UIs feel slow if you wait for a server before updating the UI.
 *   "Optimistic updates" fix this by assuming success and showing the result
 *   immediately, then correcting if the server disagrees.
 *
 * BEFORE REACT 19:
 *   You had to manage this manually:
 *   const [items, setItems] = useState([]);
 *   const [pendingIds, setPendingIds] = useState(new Set());
 *
 *   const toggleLike = async (id) => {
 *     setPendingIds(s => new Set([...s, id]));
 *     setItems(items => items.map(i => i.id === id ? {...i, liked: !i.liked} : i));
 *     try {
 *       await api.toggleLike(id);
 *     } catch(e) {
 *       // MANUAL REVERT — error prone and complex
 *       setItems(items => items.map(i => i.id === id ? {...i, liked: !i.liked} : i));
 *     } finally {
 *       setPendingIds(s => { const n = new Set(s); n.delete(id); return n; });
 *     }
 *   };
 *
 * AFTER REACT 19:
 *   const [optimisticItems, addOptimistic] = useOptimistic(
 *     items,
 *     (state, {id, action}) => state.map(i =>
 *       i.id === id ? {...i, liked: !i.liked, _pending: true} : i
 *     )
 *   );
 *   // Call addOptimistic({id, action:'toggle'}) inside startTransition
 *   // React handles revert on failure automatically!
 *
 * PRODUCTION USE:
 *   - Social media likes, follows, bookmarks
 *   - Shopping cart add/remove
 *   - Todo list completion
 *   - Any interaction where latency would feel laggy
 *
 * IMPORTANT RULES:
 *   1. Always wrap addOptimistic call in startTransition
 *   2. The updateFn must be a pure function (no side effects)
 *   3. Optimistic state is TEMPORARY — it reverts when state prop changes
 */

import { useState, useOptimistic, startTransition, useActionState } from 'react';
import { getAvatarColor, getInitials } from '../App';

// ─── Simulated API calls (with artificial delay) ──────────────────
const INITIAL_POSTS = [
  { id: 1, author: 'Alice Johnson', content: 'Just shipped a React 19 feature! useOptimistic is a game changer.', likes: 24, liked: false, bookmarked: false },
  { id: 2, author: 'Bob Martinez', content: 'The new form Actions API in React 19 is so clean. No more e.preventDefault()!', likes: 18, liked: true, bookmarked: true },
  { id: 3, author: 'Carol White', content: 'useFormStatus means I never have to prop-drill loading states again. 🎉', likes: 31, liked: false, bookmarked: false },
];

function simulateApiCall(shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error('Network error'));
      else resolve({ ok: true });
    }, 1200);
  });
}

// ─── Individual Post Card ─────────────────────────────────────────
function PostCard({ post, onToggleLike, onToggleBookmark }) {
  return (
    <div className="card" style={{
      borderLeft: post.liked ? '3px solid var(--accent-primary)' : '3px solid var(--border-card)',
      opacity: post._pending ? 0.7 : 1,
      transition: 'all 0.25s ease',
    }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="avatar" style={{ background: getAvatarColor(post.author) }}>
          {getInitials(post.author)}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{post.author}</div>
          {post._pending && (
            <div style={{ fontSize: '0.7rem', color: 'var(--accent-warning)' }}>
              ⏳ Syncing with server…
            </div>
          )}
        </div>
      </div>

      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1rem' }}>
        {post.content}
      </p>

      <div className="flex gap-4">
        <button
          className="btn btn-ghost btn-sm"
          style={{ color: post.liked ? 'var(--accent-primary)' : 'var(--text-muted)' }}
          onClick={() => onToggleLike(post.id)}
          disabled={post._pending}
        >
          {post.liked ? '❤️' : '🤍'} {post.likes}
        </button>
        <button
          className="btn btn-ghost btn-sm"
          style={{ color: post.bookmarked ? 'var(--accent-warning)' : 'var(--text-muted)' }}
          onClick={() => onToggleBookmark(post.id)}
          disabled={post._pending}
        >
          {post.bookmarked ? '🔖' : '🏷️'} {post.bookmarked ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  );
}

// ─── Demo: Optimistic "will fail" ─────────────────────────────────
function FailureDemo() {
  const [messages, setMessages] = useState(['Message 1', 'Message 2']);

  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state, newMsg) => [...state, { text: newMsg, _pending: true }]
  );

  const [state, sendAction, isPending] = useActionState(
    async (_, formData) => {
      const text = formData.get('message');

      // 1. Optimistic update — show message IMMEDIATELY
      startTransition(() => addOptimisticMessage(text));

      // 2. Simulate failing API
      try {
        await simulateApiCall(true);   // <-- will fail!
        setMessages(m => [...m, text]); // only runs on success
        return null;
      } catch (err) {
        // Optimistic state REVERTS automatically — message disappears
        return `Failed to send: ${err.message}`;
      }
    },
    null
  );

  return (
    <div className="card">
      <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>🔴 Failure & Revert Demo</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
        Type a message and submit. It appears instantly (optimistic), then disappears after 1.2s when the simulated API fails.
        <strong> This is automatic rollback.</strong>
      </p>

      <div style={{ marginBottom: '1rem' }}>
        {optimisticMessages.map((msg, i) => (
          <div key={i} style={{
            padding: '0.5rem 0.75rem',
            borderRadius: '8px',
            marginBottom: '0.5rem',
            background: (msg._pending) ? 'rgba(251,191,36,0.1)' : 'rgba(108,99,255,0.1)',
            border: `1px solid ${msg._pending ? 'rgba(251,191,36,0.3)' : 'rgba(108,99,255,0.2)'}`,
            color: msg._pending ? 'var(--accent-warning)' : 'var(--text-primary)',
            fontSize: '0.875rem',
          }}>
            {msg._pending && '⏳ '}{msg.text || msg}
          </div>
        ))}
      </div>

      <form action={sendAction} className="flex gap-2">
        <input
          name="message"
          type="text"
          className="form-input"
          placeholder="Type a message…"
          required
          disabled={isPending}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={isPending}>
          {isPending ? <span className="spinner" /> : 'Send'}
        </button>
      </form>

      {state && <div className="alert alert-error mt-4">⚠️ {state} (message was reverted)</div>}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function OptimisticPage() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [simulateFail, setSimulateFail] = useState(false);

  /**
   * ✅ useOptimistic on the posts list
   *
   * updateFn: (currentState, { id, field, value }) => newState
   * We mark the affected post with _pending: true (shown in UI as faded)
   * and toggle the field immediately.
   */
  const [optimisticPosts, updateOptimistic] = useOptimistic(
    posts,
    (state, { id, field, value, delta }) =>
      state.map(p =>
        p.id === id
          ? { ...p, [field]: value, likes: p.likes + (delta || 0), _pending: true }
          : p
      )
  );

  const toggleLike = (postId) => {
    const post = posts.find(p => p.id === postId);
    const newLiked = !post.liked;

    // ✅ Optimistic update happens INSTANTLY
    startTransition(() => {
      updateOptimistic({
        id: postId,
        field: 'liked',
        value: newLiked,
        delta: newLiked ? 1 : -1,
      });
    });

    // Real API call happens in background
    simulateApiCall(simulateFail)
      .then(() => {
        setPosts(prev =>
          prev.map(p =>
            p.id === postId
              ? { ...p, liked: newLiked, likes: p.likes + (newLiked ? 1 : -1) }
              : p
          )
        );
      })
      .catch(() => {
        // On failure: optimistic state auto-reverts because `posts` didn't change
        console.warn('Like failed — optimistic update rolled back');
      });
  };

  const toggleBookmark = (postId) => {
    const post = posts.find(p => p.id === postId);
    const newBookmarked = !post.bookmarked;

    startTransition(() => {
      updateOptimistic({ id: postId, field: 'bookmarked', value: newBookmarked, delta: 0 });
    });

    simulateApiCall(simulateFail)
      .then(() => {
        setPosts(prev =>
          prev.map(p => p.id === postId ? { ...p, bookmarked: newBookmarked } : p)
        );
      })
      .catch(() => console.warn('Bookmark failed — rolled back'));
  };

  return (
    <div className="page-container">
      <title>useOptimistic — React 19 Lab</title>

      <div className="page-header">
        <div className="feature-badge">⚡ useOptimistic · startTransition</div>
        <h1>useOptimistic</h1>
        <p>Experience instant UI updates that automatically revert if the server fails.</p>
      </div>

      <div className="concept-box">
        <h4>📚 React 19 Concept: useOptimistic</h4>
        <p>
          Click ❤️ or 🔖 — the count changes <strong>instantly</strong> (0ms delay).
          Behind the scenes, a 1.2 second "API call" is in progress.
          Toggle "Simulate Failure" to see the optimistic update <strong>automatically revert</strong>
          when the API fails. No manual revert code needed!
        </p>
      </div>

      {/* Controls */}
      <div className="card mb-6" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={simulateFail}
            onChange={e => setSimulateFail(e.target.checked)}
            style={{ width: '16px', height: '16px', accentColor: 'var(--accent-danger)' }}
          />
          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: simulateFail ? 'var(--accent-danger)' : 'var(--text-primary)' }}>
            {simulateFail ? '🔴 Simulating Failure (optimistic will revert)' : '🟢 Success mode (optimistic persists)'}
          </span>
        </label>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
          API delay: 1.2s
        </span>
      </div>

      {/* Posts */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {optimisticPosts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onToggleLike={toggleLike}
            onToggleBookmark={toggleBookmark}
          />
        ))}
      </div>

      {/* Failure demo section */}
      <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
        Failure & Auto-Revert Demo
      </h2>
      <FailureDemo />
    </div>
  );
}
