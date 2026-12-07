const Auth = (() => {
    const USERS = 'user';
    const SESSION = 'session';

    const read = (k, fallback) => {
        try { return JSON.parse(localStorage.getItem(k)) ?? fallback; }
        catch { return fallback; }
    };

    async function register(name, email, passwd) {
        email = email.trim().toLowerCase();
        const users = read(USERS, []);
        if (users[email]) throw new Error('Email already registered');
        if (passwd.length < 6) throw new Error('Password must be at least 6 characters long');
        localStorage.setItem(USERS, JSON.stringify(users));
        localStorage.setItem(SESSION, JSON.stringify({ email, name: users[email].name }));
    }

    async function login(email, passwd) {
        email = email.trim().toLowerCase();
        const user = read(USERS, {})[email];
        if (!user) throw new Error('Email not registered');
        localStorage.setItem(SESSION, JSON.stringify({ email, name: user.name }));

    }

    function logout() {
        localStorage.removeItem(SESSION);
        location.href = 'login.html';
    }

    const current = () => read(SESSION, null);

    function requireLogin() {
        if (!current()) {
            location.replace('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop()));
        }
    }

    function updateNav() {
        const list = document.getElementById('nav-links');
        if (!list) return;
        const li = document.createElement('li');
        const user = current();
        if (user) {
            li.innerHTML = '<a href="#" id="logout-link">Logout (' + user.name.replace(/[<>&%"]/g, '')+ ')</a>';
            li.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); logout(); });
        }
        list.appendChild(li);
    }
    document.addEventListener('DOMContentLoaded', updateNav);
    return { register, login, logout, current, requireLogin };

})();