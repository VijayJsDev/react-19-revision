/**
 * API Layer — src/api/users.js
 *
 * WHY THIS FILE EXISTS:
 * Separating API calls from components is a fundamental best practice.
 * In React 19, Actions (async functions used in form actions / startTransition)
 * often call these API functions directly. By centralising them here,
 * every React 19 feature we build can import the same, tested functions.
 *
 * BEFORE REACT 19:
 * You would wrap these in useEffect + useState:
 *   useEffect(() => { fetchUsers().then(setUsers) }, [])
 *
 * WITH REACT 19:
 * These same functions are called inside "Actions" (async functions passed
 * to useActionState, startTransition, or form action props).
 */

const BASE_URL = 'http://localhost:3001';

// ─── GET ALL USERS ────────────────────────────────────────────────────────────
export async function getUsers() {
  const res = await fetch(`${BASE_URL}/users`);
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
}

// ─── GET SINGLE USER ─────────────────────────────────────────────────────────
export async function getUserById(id) {
  const res = await fetch(`${BASE_URL}/users/${id}`);
  if (!res.ok) throw new Error(`User ${id} not found`);
  return res.json();
}

// ─── CREATE USER ─────────────────────────────────────────────────────────────
export async function createUser(userData) {
  const res = await fetch(`${BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...userData,
      id: crypto.randomUUID(),          // stable unique ID
      status: 'active',
      createdAt: new Date().toISOString(),
    }),
  });
  if (!res.ok) throw new Error('Failed to create user');
  return res.json();
}

// ─── UPDATE USER ─────────────────────────────────────────────────────────────
export async function updateUser(id, userData) {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  if (!res.ok) throw new Error('Failed to update user');
  return res.json();
}

// ─── DELETE USER ─────────────────────────────────────────────────────────────
export async function deleteUser(id) {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete user');
  // json-server returns empty body on DELETE
  return { id };
}
