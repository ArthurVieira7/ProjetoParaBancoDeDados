let usersDB = JSON.parse(localStorage.getItem('usersDB')) || [
    {
        id: 1,
        name: 'Usuário Comum',
        email: 'user@empresa.com',
        password: 'user123',
        profile: 'user',
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        name: 'Administrador',
        email: 'admin@empresa.com',
        password: 'admin123',
        profile: 'admin',
        createdAt: new Date().toISOString()
    }
];

function saveUsersToLocalStorage() {
    localStorage.setItem('usersDB', JSON.stringify(usersDB));
}

saveUsersToLocalStorage();

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showRegisterBtn = document.getElementById('showRegister');
const showLoginBtn = document.getElementById('showLogin');
const forgotPasswordBtn = document.getElementById('forgotPassword');
const profileOptions = document.querySelectorAll('.profile-option');
const togglePasswordBtns = document.querySelectorAll('.toggle-password');
const rememberMeCheckbox = document.getElementById('rememberMe');

let selectedProfile = 'user';

function loadSavedCredentials() {
    const savedEmail = localStorage.getItem('savedEmail');
    const savedProfile = localStorage.getItem('savedProfile');
    if (savedEmail && savedProfile) {
        document.getElementById('email').value = savedEmail;
        selectedProfile = savedProfile;
        profileOptions.forEach(opt => {
            opt.classList.remove('active');
            if (opt.getAttribute('data-profile') === savedProfile) {
                opt.classList.add('active');
            }
        });
        if (rememberMeCheckbox) rememberMeCheckbox.checked = true;
    }
}

loadSavedCredentials();

profileOptions.forEach(option => {
    option.addEventListener('click', () => {
        profileOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        selectedProfile = option.getAttribute('data-profile');
    });
});

togglePasswordBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const input = btn.parentElement.querySelector('input');
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        btn.classList.toggle('fa-eye');
        btn.classList.toggle('fa-eye-slash');
    });
});

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function showLoading(button) {
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Carregando...';
    button.disabled = true;
    return originalText;
}

function hideLoading(button, originalText) {
    button.innerHTML = originalText;
    button.disabled = false;
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const button = document.getElementById('loginBtn');
    const originalText = showLoading(button);
    
    setTimeout(() => {
        const user = usersDB.find(u => u.email === email && u.password === password);
        
        if (user) {
            if (user.profile === selectedProfile) {
                const session = {
                    userId: user.id,
                    name: user.name,
                    email: user.email,
                    profile: user.profile,
                    loginTime: new Date().toISOString()
                };
                localStorage.setItem('currentSession', JSON.stringify(session));
                if (rememberMeCheckbox && rememberMeCheckbox.checked) {
                    localStorage.setItem('savedEmail', email);
                    localStorage.setItem('savedProfile', user.profile);
                } else {
                    localStorage.removeItem('savedEmail');
                    localStorage.removeItem('savedProfile');
                }
                
                showNotification(`Bem-vindo, ${user.name}! Redirecionando...`, 'success');
                setTimeout(() => {
                    if (user.profile === 'admin') {
                        window.location.href = 'admin-dashboard.html';
                    } else {
                        window.location.href = 'user-dashboard.html';
                    }
                }, 1500);
            } else {
                showNotification(`Você selecionou o perfil ${selectedProfile}, mas esta conta é de ${user.profile}`, 'error');
                hideLoading(button, originalText);
            }
        } else {
            showNotification('Email ou senha incorretos!', 'error');
            hideLoading(button, originalText);
            const card = document.querySelector('.login-card-full');
            card.style.animation = 'shake 0.5s ease-out';
            setTimeout(() => {
                card.style.animation = '';
            }, 500);
        }
    }, 1000);
});

registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const profile = document.querySelector('input[name="regProfile"]:checked').value;
    if (!name || !email || !password) {
        showNotification('Preencha todos os campos!', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('As senhas não coincidem!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('A senha deve ter no mínimo 6 caracteres!', 'error');
        return;
    }
    if (usersDB.find(u => u.email === email)) {
        showNotification('Este email já está cadastrado!', 'error');
        return;
    }

    const newUser = {
        id: usersDB.length + 1,
        name,
        email,
        password,
        profile,
        createdAt: new Date().toISOString()
    };
    
    usersDB.push(newUser);
    saveUsersToLocalStorage();
    
    showNotification('Cadastro realizado com sucesso! Faça login.', 'success');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    registerForm.reset();
});

forgotPasswordBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showNotification('Entre em contato com o suporte: suporte@corpsystem.com', 'info');
});

if (showRegisterBtn) {
    showRegisterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    });
}

if (showLoginBtn) {
    showLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    });
}

const currentSession = localStorage.getItem('currentSession');
if (currentSession && (window.location.pathname === '/' || window.location.pathname === '/index.html')) {
    const session = JSON.parse(currentSession);
    if (session.profile === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else {
        window.location.href = 'user-dashboard.html';
    }
}