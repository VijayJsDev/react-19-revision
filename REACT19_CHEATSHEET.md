# React 19 Cheat Sheet

> Quick reference for React 19 features, hooks, and interview preparation.

---

## 🆕 React 19 New Hooks

| Hook | Import | Returns | Use When |
|------|--------|---------|----------|
| `useActionState` | `react` | `[state, action, isPending]` | Any async form or mutation |
| `useOptimistic` | `react` | `[optimisticState, addOptimistic]` | Instant UI feedback before API |
| `useFormStatus` | `react-dom` | `{pending, data, method, action}` | Self-aware form children |

---

## 🔁 Classic React Hooks (Still Used in React 19)

| Hook | Use When |
|------|----------|
| `useState` | Local component state |
| `useEffect` | Side effects, subscriptions, timers |
| `useRef` | DOM refs, mutable non-reactive values |
| `useMemo` | Expensive computations (memoize result) |
| `useCallback` | Stable function references (memoize function) |
| `useReducer` | Complex state machines, action-based updates |
| `useContext` | Reading React context |
| `useId` | Stable unique IDs for SSR |
| `useTransition` | Mark updates as non-urgent (with isPending) |
| `useDeferredValue` | Defer expensive re-renders |

---

## ⚡ useActionState

```jsx
import { useActionState } from 'react';

const [state, action, isPending] = useActionState(
  async (prevState, formData) => {
    // prevState = previous state value
    // formData = FormData from the form
    try {
      const result = await api.submit(formData.get('name'));
      return { data: result, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  },
  { data: null, error: null }  // initial state
);

// Usage:
<form action={action}>
  <input name="name" disabled={isPending} />
  {state.error && <p>{state.error}</p>}
  <button type="submit" disabled={isPending}>
    {isPending ? 'Loading…' : 'Submit'}
  </button>
</form>
```

**Key points:**
- Action receives `(prevState, formData)` — both arguments!
- Return value becomes the new `state`
- `isPending` is `true` while async is running
- Works with both sync and async functions

---

## ⚡ useOptimistic

```jsx
import { useOptimistic, startTransition } from 'react';

const [optimisticItems, addOptimistic] = useOptimistic(
  items,                    // source of truth (real state)
  (currentState, newValue) => // pure update function
    currentState.map(item =>
      item.id === newValue.id
        ? { ...item, ...newValue, _pending: true }
        : item
    )
);

// Trigger optimistic update:
const handleLike = (id) => {
  startTransition(() => {
    addOptimistic({ id, liked: true });  // INSTANT
  });
  
  api.like(id)
    .then(() => setItems(/* real update */))
    .catch(() => { /* no real state change = auto revert! */ });
};
```

**Key points:**
- `optimisticItems` — use this for rendering (may differ from `items`)
- Always wrap `addOptimistic` in `startTransition`
- Auto-reverts when real `state` prop doesn't change (API fail scenario)
- `updateFn` must be a pure function

---

## ⚡ useFormStatus

```jsx
import { useFormStatus } from 'react-dom';  // ← from react-dom!

// Must be INSIDE the form, not the form's component:
function SubmitButton() {
  const { pending, data, method, action } = useFormStatus();
  
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Submitting…' : 'Submit'}
    </button>
  );
}

// Parent form:
function MyForm() {
  const [state, formAction] = useActionState(myAction, null);
  return (
    <form action={formAction}>
      <input name="email" />
      <SubmitButton />  {/* ← child reads form status automatically */}
    </form>
  );
}
```

**Key points:**
- Import from `'react-dom'`, NOT `'react'`
- Must be called in a **child** of the `<form>` element
- `data` property = the `FormData` currently being submitted
- Works with `<form action={fn}>` Actions, not `onSubmit` handlers

---

## ⚡ Ref as Prop (No forwardRef!)

```jsx
// ✅ React 19 — ref is just a prop
function MyInput({ ref, placeholder, ...props }) {
  return <input ref={ref} placeholder={placeholder} {...props} />;
}

// Usage — exactly the same as before
const inputRef = useRef(null);
<MyInput ref={inputRef} placeholder="Type here" />

// Ref callback with cleanup (React 19 new!)
<div
  ref={(node) => {
    const observer = new ResizeObserver(callback);
    observer.observe(node);
    return () => observer.disconnect();  // ← cleanup on unmount
  }}
/>
```

**Key points:**
- `forwardRef` still works but is now a legacy API
- `ref` is received as a normal prop in function components
- Ref callbacks can return a cleanup function (like `useEffect`)

---

## ⚡ Native Metadata

```jsx
// React 19 — no library needed!
function ProductPage({ product }) {
  return (
    <div>
      <title>{product.name} — My Shop</title>
      <meta name="description" content={product.description} />
      <meta property="og:image" content={product.imageUrl} />
      <link rel="canonical" href={`/products/${product.id}`} />
      
      <h1>{product.name}</h1>
    </div>
  );
}
// React hoists <title>, <meta>, <link> to <head> automatically
```

---

## 🚀 Form Actions — Quick Reference

```jsx
// Pattern 1: Inline action
<form action={async (formData) => {
  await api.submit(formData.get('name'));
}}>

// Pattern 2: With useActionState (recommended)
const [state, action, isPending] = useActionState(myAction, initial);
<form action={action}>

// Pattern 3: Button-level action (overrides form action)
<button formAction={async (formData) => { /* different action */ }}>
  Alternative Action
</button>
```

---

## 📋 Common Patterns

### Pattern: Standard API Form
```jsx
function CreateItemForm() {
  const [state, action, isPending] = useActionState(
    async (_, formData) => {
      const errors = validate(formData);
      if (errors) return { errors };
      await api.create(Object.fromEntries(formData));
      return { success: true };
    },
    { errors: null, success: false }
  );

  return (
    <form action={action}>
      {state.errors?.name && <p>{state.errors.name}</p>}
      <input name="name" />
      <SubmitButton />
    </form>
  );
}
```

### Pattern: Optimistic List Delete
```jsx
const [optimisticItems, removeOptimistic] = useOptimistic(
  items,
  (state, id) => state.filter(item => item.id !== id)
);

const handleDelete = (id) => {
  startTransition(() => removeOptimistic(id));
  api.delete(id).catch(() => {/* auto revert */});
};
```

### Pattern: Self-Aware Design System Button
```jsx
// Build once, use everywhere
function Button({ children, variant = 'primary', ...props }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={`btn btn-${variant}`}
      disabled={pending || props.disabled}
      {...props}
    >
      {pending ? <><Spinner /> Loading…</> : children}
    </button>
  );
}
```

---

## 🔄 Concurrent React Quick Reference

| API | Use When |
|-----|----------|
| `startTransition(fn)` | Non-urgent state update (keep UI responsive) |
| `useTransition()` | Same + gives you `isPending` boolean |
| `useDeferredValue(val)` | Defer rendering of expensive derived values |
| `<Suspense fallback>` | Show placeholder while async component/data loads |

---

## 🧠 React 19 Interview Questions — Quick Answers

| Question | Answer |
|----------|--------|
| Where is `useActionState` from? | `react` |
| Where is `useFormStatus` from? | `react-dom` |
| What are the 3 returns of `useActionState`? | `[state, action, isPending]` |
| What are the 2 returns of `useOptimistic`? | `[optimisticState, addOptimistic]` |
| Why wrap `addOptimistic` in `startTransition`? | Marks as non-urgent; allows interruption |
| Does `forwardRef` work in React 19? | Yes, but it's legacy |
| What does `useFormStatus` read? | Nearest ancestor `<form>` with an action |
| What replaces `react-helmet` in React 19? | Native `<title>` and `<meta>` tags |
| What does an Action receive? | `(prevState, FormData)` |
| What triggers automatic revert in `useOptimistic`? | Real `state` not changing (API failure) |

---

## 📁 Project Files Quick Reference

| File | React 19 Feature |
|------|-----------------|
| `src/components/UserForm.jsx` | `useActionState`, Form Actions |
| `src/components/SubmitButton.jsx` | `useFormStatus` |
| `src/components/DeleteUserButton.jsx` | Actions, `useFormStatus` |
| `src/pages/UsersPage.jsx` | `useOptimistic`, `startTransition` |
| `src/pages/ActionStatePage.jsx` | `useActionState` (3 demos) |
| `src/pages/OptimisticPage.jsx` | `useOptimistic` (2 demos) |
| `src/pages/FormStatusPage.jsx` | `useFormStatus` (3 demos) |
| `src/pages/RefsPage.jsx` | Ref as prop, Ref cleanup |
| `src/pages/DashboardPage.jsx` | Native `<title>`, `<meta>` |
| `src/App.jsx` | `Suspense`, lazy loading |

---

## 🎯 20 Practical Interview Questions

1. What is a React 19 "Action" and how does it differ from `onSubmit`?
2. How does `useActionState` replace `useState` + `useEffect` for forms?
3. Explain the `prevState` argument in `useActionState` and give a use case.
4. Why must `useFormStatus` be called in a child component, not the form component itself?
5. What import path is `useFormStatus` from, and why is it different from `useActionState`?
6. How does `useOptimistic` automatically revert changes when an API call fails?
7. Why should `addOptimistic` be wrapped in `startTransition`?
8. What replaced `forwardRef` in React 19?
9. Can ref callbacks return cleanup functions in React 19? Give an example use case.
10. What native HTML tags does React 19 now hoist to `<head>` automatically?
11. What is the difference between `useTransition` and `startTransition`?
12. How does `useDeferredValue` help with performance?
13. What are the 4 properties returned by `useFormStatus`?
14. How would you implement a multi-step form wizard using `useActionState`?
15. Can `useOptimistic` be used outside of forms? Give a real-world example.
16. How does React 19 handle automatic batching compared to React 17?
17. What happens if an Action throws an uncaught error?
18. How would you debounce an async Action to prevent rapid API calls?
19. What is the `permalink` argument of `useActionState` used for?
20. How do you implement server-side progressive enhancement using form Actions?

---

## 💻 5 Coding Exercises

### Exercise 1: Newsletter Subscribe Form
Build a newsletter subscription form that:
- Uses `useActionState` for async submission
- Shows validation errors (empty email, invalid format)
- Shows success message after API call
- Uses `useFormStatus` for the submit button

### Exercise 2: Todo List with Optimistic Updates
Build a todo list where:
- Adding a todo shows instantly (`useOptimistic`)
- Completing a todo updates the checkbox instantly
- Failure simulates and auto-reverts
- Uses `startTransition` correctly

### Exercise 3: Paginated Search
Build a search page where:
- Each search uses `useActionState`
- Previous results stay visible while loading (using `prevState`)
- Shows "Attempt #N" to demonstrate prevState accumulation
- Has a clear button that resets state

### Exercise 4: Design System Form Components
Build 4 form components that all use `useFormStatus`:
- `<SmartInput>` — disables and fades during submission
- `<SmartButton>` — shows spinner during submission
- `<SubmissionProgress>` — animated progress bar
- `<FieldPreview>` — shows "Submitting {name}…" from `data` property

### Exercise 5: User Card with All React 19 Features
Build a user profile card component that:
- Passes `ref` to an inner DOM element (no forwardRef)
- Uses ref callback cleanup for a tooltip observer
- Uses `useOptimistic` for a follow/unfollow button
- Uses native `<title>` when this profile is the active page
- Uses `useActionState` for an inline edit form
