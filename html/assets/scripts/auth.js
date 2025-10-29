// ---Toggles Password Visibility---
function togglePassword(id, icon) {
    const input = document.getElementById(id);
    if (input.type === "password") {
        input.type = "text";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
    } else {
        input.type = "password";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
    }
}

// --- Password Strength Checker ---
const passwordInput = document.getElementById('password');
if (passwordInput) {
    passwordInput.addEventListener('input', checkPasswordStrength); 
}

function checkPasswordStrength() {
    const password = passwordInput.value;

    const length = document.getElementById('length');
    const uppercase = document.getElementById('uppercase');
    const lowercase = document.getElementById('lowercase');
    const number = document.getElementById('number');
    const special = document.getElementById('special');

    // Checking password conditions
    toggleValid(length, password.length >= 8);
    toggleValid(uppercase, /[A-Z]/.test(password));
    toggleValid(lowercase, /[a-z]/.test(password));
    toggleValid(number, /[0-9]/.test(password));
    toggleValid(special, /[!@#$%^&*]/.test(password));
}

// Toggle valid/invalid color
function toggleValid(element, condition) {
    if (condition) {
        element.classList.add("valid");
        element.classList.remove("invalid");
    } else {
        element.classList.add("invalid");
        element.classList.remove("valid");
    }
}

// --- Regisering User function ---
function registerUser() {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm_password').value;

    // Checking conditions before submission
    const isStrong =
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[!@#$%^&*]/.test(password);

    if (!isStrong) {
        alert('Password does not meet strength requirements.');
        return;
    }

    if (!username || !email || !password || !confirmPassword) {
        alert('Please fill in all fields.');
        return;
    }

    if (password !== confirmPassword) {
        alert('Passwords do not match.');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];

    if(users.some((u) => u.email === email)) {
        alert('Email is already registered.');
        return;
    }

    if(users.some((u) => u.username === username)) {
        alert('Username is already taken.');
        return;
    }

    users.push({ username, email, password });
    localStorage.setItem('users', JSON.stringify(users));
    alert('Registration successful! You can now log in.');
    window.location.href = 'login.html';
}

// --- Login User function ---
function loginUser() {
    const emailOrUsername = document.getElementById('email').value.trim();
    const password = document.getElementById('login_password').value;

    if (!emailOrUsername || !password) {
        alert('Please fill in all fields.');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Try to find user by email or username
    const user = users.find((u) => 
        (u.email === emailOrUsername || u.username === emailOrUsername) && u.password === password
    );

    if (user) {
        alert(`Welcome ${user.username}!`);
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'menu.html';
    } else {
        alert('Invalid email/username or password.');
    }
}