// Simple local login. Accounts live in this browser's localStorage only.
const Auth = (() => {
  const USERS = 'hh_users';
  const SESSION = 'hh_session';

  const read = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? fallback; }
    catch { return fallback; }
  };

  // Salted SHA-256 (falls back to plain encoding if crypto.subtle is unavailable)
  async function hash(password, salt) {
    const text = salt + password;
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(unescape(encodeURIComponent(text)));
  }

  const newSalt = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

  async function register(name, email, password) {
    email = email.trim().toLowerCase();
    const users = read(USERS, {});
    if (users[email]) throw new Error('An account with this email already exists.');
    if (password.length < 6) throw new Error('Password must be at least 6 characters.');
    const salt = newSalt();
    users[email] = { name: name.trim(), salt, hash: await hash(password, salt) };
    localStorage.setItem(USERS, JSON.stringify(users));
    localStorage.setItem(SESSION, JSON.stringify({ email, name: users[email].name }));
  }

  async function login(email, password) {
    email = email.trim().toLowerCase();
    const user = read(USERS, {})[email];
    if (!user || user.hash !== await hash(password, user.salt)) {
      throw new Error('Incorrect email or password.');
    }
    localStorage.setItem(SESSION, JSON.stringify({ email, name: user.name }));
  }

  function logout() {
    localStorage.removeItem(SESSION);
    location.href = 'login.html';
  }

  const current = () => read(SESSION, null);

  // Call on pages that need a logged-in user
  function requireLogin() {
    if (!current()) {
      location.replace('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop()));
    }
  }

  // Adds "Login" or "Hi, Name · Logout" to the nav automatically
  function updateNav() {
    const list = document.getElementById('nav-links');
    if (!list) return;
    const li = document.createElement('li');
    const user = current();
    if (user) {
      li.innerHTML = '<a href="#" id="logout-link">Logout (' +
        user.name.replace(/[<>&"]/g, '') + ')</a>';
      li.querySelector('a').addEventListener('click', e => { e.preventDefault(); logout(); });
    } else {
      li.innerHTML = '<a href="login.html">Login</a>';
    }
    list.appendChild(li);
  }

  document.addEventListener('DOMContentLoaded', updateNav);
  return { register, login, logout, current, requireLogin };
})();