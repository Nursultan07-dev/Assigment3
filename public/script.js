function showLogin() {
    const loginSec = document.getElementById('login-section');
    const regSec = document.getElementById('register-section');
    if (loginSec && regSec) {
        loginSec.style.display = 'block';
        regSec.style.display = 'none';
    }
}

function showRegister() {
    const loginSec = document.getElementById('login-section');
    const regSec = document.getElementById('register-section');
    if (loginSec && regSec) {
        regSec.style.display = 'block';
        loginSec.style.display = 'none';
    }
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', function(event) {
        event.preventDefault();
        const submitBtn = event.target.querySelector('button');
        const originalText = submitBtn.innerText;
        const userData = {
            username: document.getElementById('reg-username').value,
            email: document.getElementById('reg-email').value,
            password: document.getElementById('reg-password').value
        };
        submitBtn.innerText = "Loading...";
        submitBtn.disabled = true;
        fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        })
        .then(response => {
            if (!response.ok) return response.json().then(err => { throw new Error(err.error) });
            return response.json();
        })
        .then(() => {
            alert("Registration successful!");
            showLogin();
        })
        .catch(error => alert("Registration error: " + error.message))
        .finally(() => {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        });
    });
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', function(event) {
        event.preventDefault();
        const submitBtn = event.target.querySelector('button');
        const originalText = submitBtn.innerText;
        const loginData = {
            email: document.getElementById('login-email').value,
            password: document.getElementById('login-password').value
        };
        submitBtn.innerText = "Logging in...";
        submitBtn.disabled = true;
        fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData)
        })
        .then(response => {
            if (!response.ok) return response.json().then(err => { throw new Error(err.error || "Login failed") });
            return response.json();
        })
        .then(data => {
            if (data.message === "Welcome") window.location.href = '/profile.html';
        })
        .catch(error => alert("Error: " + error.message))
        .finally(() => {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        });
    });
}

async function loadProfile() {
    try {
        const response = await fetch('/api/profile'); 
        if (response.ok) {
            const user = await response.json();
            const uElem = document.getElementById('username');
            const eElem = document.getElementById('email');
            const aElem = document.getElementById('avatar-preview');
            if (uElem) uElem.innerText = user.username;
            if (eElem) eElem.innerText = user.email;
            if (aElem && user.avatar) aElem.src = `data:image/png;base64,${user.avatar}`;
        } else {
            window.location.href = '/index.html';
        }
    } catch (err) {
        window.location.href = '/index.html';
    }
}

async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/index.html';
}

async function uploadPhoto() {
    const fileInput = document.getElementById('avatar-input');
    if (!fileInput || !fileInput.files[0]) return alert("Please select a file");
    const formData = new FormData();
    formData.append('avatar', fileInput.files[0]);
    const response = await fetch('/api/upload-avatar', {
        method: 'POST',
        body: formData
    });
    if (response.ok) {
        const data = await response.json();
        const aElem = document.getElementById('avatar-preview');
        if (aElem) aElem.src = `data:image/png;base64,${data.image}`;
        alert("Photo updated!");
    } else {
        alert("Server error during upload");
    }
}

if (window.location.pathname.includes('profile.html')) {
    loadProfile();
}