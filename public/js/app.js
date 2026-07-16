// Shared helpers used across all pages.

async function apiFetch(url, options = {}) {
  const opts = Object.assign({
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin'
  }, options);
  if (opts.body && typeof opts.body !== 'string') {
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, opts);
  let data = {};
  try { data = await res.json(); } catch (e) { /* no body */ }
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong.');
  }
  return data;
}

async function getSession() {
  try {
    return await apiFetch('/api/auth/session');
  } catch (e) {
    return { loggedIn: false };
  }
}

async function logout() {
  try { await apiFetch('/api/auth/logout', { method: 'POST' }); } catch (e) {}
  window.location.href = 'login.html';
}

// Redirect helpers used at top of protected pages
async function requireLogin() {
  const session = await getSession();
  if (!session.loggedIn) {
    window.location.href = 'login.html';
    return null;
  }
  return session.user;
}

async function requireAdminSession() {
  const session = await getSession();
  if (!session.loggedIn || session.user.role !== 'admin') {
    window.location.href = 'login.html';
    return null;
  }
  return session.user;
}

// Simple inline message helper. Expects a container element with the given id.
function showMessage(elId, text, isError) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.style.display = 'block';
  el.style.padding = '10px';
  el.style.borderRadius = '5px';
  el.style.marginBottom = '12px';
  el.style.fontSize = '14px';
  if (isError) {
    el.style.background = '#fdecea';
    el.style.color = '#c0392b';
    el.style.border = '1px solid #f5b7b1';
  } else {
    el.style.background = '#eafaf1';
    el.style.color = '#1e8449';
    el.style.border = '1px solid #a9dfbf';
  }
}
