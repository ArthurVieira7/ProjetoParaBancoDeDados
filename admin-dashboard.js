const session = JSON.parse(localStorage.getItem('currentSession'));
if (session) {
    document.getElementById('adminName').textContent = session.name;
}

const adminNavLinks = document.querySelectorAll('.nav-link');
const adminPages = ['dashboard', 'users', 'projects', 'reports', 'settings', 'logs'];

adminNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.getAttribute('data-page');
        
        adminNavLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        adminPages.forEach(p => {
            const pageEl = document.getElementById(`${p}Page`);
            if (pageEl) pageEl.classList.remove('active');
        });
        
        const activePage = document.getElementById(`${page}Page`);
        if (activePage) activePage.classList.add('active');
        
        document.getElementById('pageTitle').textContent = link.querySelector('span').textContent;
        if (page === 'users') loadUsers();
        if (page === 'logs') loadLogs();
    });
});

function loadUsers() {
    const users = JSON.parse(localStorage.getItem('usersDB')) || [];
    const usersTableBody = document.getElementById('usersTableBody');
    const totalUsersSpan = document.getElementById('totalUsers');
    const usersCountSpan = document.getElementById('usersCount');
    
    if (usersTableBody) {
        usersTableBody.innerHTML = users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="badge-${user.profile}">${user.profile === 'admin' ? 'Administrador' : 'Usuário'}</span></td>
                <td>${new Date(user.createdAt).toLocaleDateString('pt-BR')}</td>
                <td class="action-buttons">
                    <button onclick="editUser(${user.id})"><i class="fas fa-edit"></i></button>
                    <button onclick="deleteUser(${user.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
        
        if (totalUsersSpan) totalUsersSpan.textContent = users.length;
        if (usersCountSpan) usersCountSpan.textContent = users.length;
    }
}
window.editUser = (id) => {
    const users = JSON.parse(localStorage.getItem('usersDB')) || [];
    const user = users.find(u => u.id === id);
    if (user) {
        const newName = prompt('Novo nome:', user.name);
        if (newName) {
            user.name = newName;
            localStorage.setItem('usersDB', JSON.stringify(users));
            loadUsers();
            showNotification('Usuário atualizado com sucesso!', 'success');
        }
    }
};
window.deleteUser = (id) => {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
        let users = JSON.parse(localStorage.getItem('usersDB')) || [];
        users = users.filter(u => u.id !== id);
        localStorage.setItem('usersDB', JSON.stringify(users));
        loadUsers();
        showNotification('Usuário excluído com sucesso!', 'success');
    }
};
document.getElementById('addUserBtn')?.addEventListener('click', () => {
    const name = prompt('Nome do usuário:');
    const email = prompt('Email:');
    const password = prompt('Senha:');
    const profile = confirm('É administrador? Clique OK para SIM, Cancelar para NÃO') ? 'admin' : 'user';
    
    if (name && email && password) {
        const users = JSON.parse(localStorage.getItem('usersDB')) || [];
        const newUser = {
            id: users.length + 1,
            name,
            email,
            password,
            profile,
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        localStorage.setItem('usersDB', JSON.stringify(users));
        loadUsers();
        showNotification('Usuário adicionado com sucesso!', 'success');
    }
});
document.getElementById('filterProfile')?.addEventListener('change', (e) => {
    const filter = e.target.value;
    const users = JSON.parse(localStorage.getItem('usersDB')) || [];
    const filteredUsers = filter === 'all' ? users : users.filter(u => u.profile === filter);
    const usersTableBody = document.getElementById('usersTableBody');
    
    if (usersTableBody) {
        usersTableBody.innerHTML = filteredUsers.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="badge-${user.profile}">${user.profile === 'admin' ? 'Administrador' : 'Usuário'}</span></td>
                <td>${new Date(user.createdAt).toLocaleDateString('pt-BR')}</td>
                <td class="action-buttons">
                    <button onclick="editUser(${user.id})"><i class="fas fa-edit"></i></button>
                    <button onclick="deleteUser(${user.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }
});
document.getElementById('searchUserInput')?.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const users = JSON.parse(localStorage.getItem('usersDB')) || [];
    const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchTerm) || u.email.toLowerCase().includes(searchTerm));
    const usersTableBody = document.getElementById('usersTableBody');
    
    if (usersTableBody) {
        usersTableBody.innerHTML = filteredUsers.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="badge-${user.profile}">${user.profile === 'admin' ? 'Administrador' : 'Usuário'}</span></td>
                <td>${new Date(user.createdAt).toLocaleDateString('pt-BR')}</td>
                <td class="action-buttons">
                    <button onclick="editUser(${user.id})"><i class="fas fa-edit"></i></button>
                    <button onclick="deleteUser(${user.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }
});
if (document.getElementById('usersChart')) {
    const ctx = document.getElementById('usersChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
            datasets: [{
                label: 'Novos Usuários',
                data: [12, 19, 15, 17, 22, 24],
                borderColor: '#d4af37',
                backgroundColor: 'rgba(212, 175, 55, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: '#e0e0e0' }
                }
            },
            scales: {
                y: {
                    ticks: { color: '#e0e0e0' },
                    grid: { color: '#3d3d3d' }
                },
                x: {
                    ticks: { color: '#e0e0e0' },
                    grid: { color: '#3d3d3d' }
                }
            }
        }
    });
}

if (document.getElementById('projectsChart')) {
    const ctx2 = document.getElementById('projectsChart').getContext('2d');
    new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: ['Concluídos', 'Em andamento', 'Planejados'],
            datasets: [{
                data: [12, 8, 4],
                backgroundColor: ['#27ae60', '#d4af37', '#3498db']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: '#e0e0e0' }
                }
            }
        }
    });
}
let adminProjects = JSON.parse(localStorage.getItem('adminProjects')) || [
    { id: 1, name: 'Sistema ERP', team: '5 membros', deadline: '2024-12-30', progress: 75 },
    { id: 2, name: 'Website Corporativo', team: '3 membros', deadline: '2024-11-15', progress: 90 },
    { id: 3, name: 'App de Delivery', team: '8 membros', deadline: '2025-01-20', progress: 45 }
];

function saveAdminProjects() {
    localStorage.setItem('adminProjects', JSON.stringify(adminProjects));
}

function loadAdminProjects() {
    const projectsGrid = document.getElementById('projectsAdminGrid');
    if (projectsGrid) {
        projectsGrid.innerHTML = adminProjects.map(project => `
            <div class="project-card">
                <i class="fas fa-project-diagram"></i>
                <h4>${project.name}</h4>
                <p><i class="fas fa-users"></i> ${project.team}</p>
                <p><i class="fas fa-calendar"></i> Deadline: ${new Date(project.deadline).toLocaleDateString('pt-BR')}</p>
                <div class="progress-bar">
                    <div class="progress" style="width: ${project.progress}%"></div>
                </div>
                <div class="action-buttons" style="margin-top: 15px;">
                    <button onclick="editAdminProject(${project.id})"><i class="fas fa-edit"></i> Editar</button>
                    <button onclick="deleteAdminProject(${project.id})"><i class="fas fa-trash"></i> Excluir</button>
                </div>
            </div>
        `).join('');
        document.getElementById('totalProjects').textContent = adminProjects.length;
    }
}

window.editAdminProject = (id) => {
    const project = adminProjects.find(p => p.id === id);
    if (project) {
        const newName = prompt('Novo nome do projeto:', project.name);
        if (newName) project.name = newName;
        const newTeam = prompt('Equipe:', project.team);
        if (newTeam) project.team = newTeam;
        const newProgress = prompt('Progresso (0-100):', project.progress);
        if (newProgress && !isNaN(newProgress)) project.progress = Math.min(100, Math.max(0, parseInt(newProgress)));
        saveAdminProjects();
        loadAdminProjects();
        showNotification('Projeto atualizado!', 'success');
    }
};

window.deleteAdminProject = (id) => {
    if (confirm('Excluir este projeto?')) {
        adminProjects = adminProjects.filter(p => p.id !== id);
        saveAdminProjects();
        loadAdminProjects();
        showNotification('Projeto excluído!', 'success');
    }
};

document.getElementById('newProjectAdminBtn')?.addEventListener('click', () => {
    const name = prompt('Nome do projeto:');
    if (name) {
        adminProjects.push({
            id: adminProjects.length + 1,
            name: name,
            team: '1 membro',
            deadline: '2025-12-31',
            progress: 0
        });
        saveAdminProjects();
        loadAdminProjects();
        showNotification('Projeto criado!', 'success');
    }
});

function loadActivities() {
    const activitiesList = document.getElementById('activitiesList');
    if (activitiesList) {
        const activities = [
            { icon: 'fa-user-plus', text: 'Novo usuário cadastrado', time: 'Há 5 minutos' },
            { icon: 'fa-edit', text: 'Configurações atualizadas', time: 'Há 1 hora' },
            { icon: 'fa-chart-line', text: 'Relatório mensal gerado', time: 'Há 2 horas' },
            { icon: 'fa-project-diagram', text: 'Novo projeto criado', time: 'Há 3 horas' }
        ];
        
        activitiesList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <i class="fas ${activity.icon}"></i>
                <div>
                    <strong>${activity.text}</strong>
                    <p>${activity.time}</p>
                </div>
            </div>
        `).join('');
    }
}

function loadLogs() {
    const logsContainer = document.getElementById('logsContainer');
    if (logsContainer) {
        const logs = [
            { action: 'Login do administrador', user: session?.email || 'admin@empresa.com', date: new Date(), type: 'info' },
            { action: 'Usuário visualizado', user: session?.email || 'admin@empresa.com', date: new Date(Date.now() - 3600000), type: 'info' },
            { action: 'Configurações acessadas', user: session?.email || 'admin@empresa.com', date: new Date(Date.now() - 7200000), type: 'info' }
        ];
        
        logsContainer.innerHTML = logs.map(log => `
            <div class="log-item">
                <i class="fas ${log.type === 'info' ? 'fa-info-circle' : 'fa-exclamation-triangle'}"></i>
                <div>
                    <strong>${log.action}</strong>
                    <p>Por: ${log.user} - ${new Date(log.date).toLocaleString('pt-BR')}</p>
                </div>
            </div>
        `).join('');
    }
}

function loadReports() {
    const reportsContainer = document.getElementById('reportsContainer');
    if (reportsContainer) {
        reportsContainer.innerHTML = `
            <div class="report-card">
                <i class="fas fa-file-pdf"></i>
                <h4>Relatório Mensal</h4>
                <p>Última geração: ${new Date().toLocaleDateString('pt-BR')}</p>
                <button class="btn-download" onclick="showNotification('Relatório gerado com sucesso!', 'success')">Gerar PDF</button>
            </div>
            <div class="report-card">
                <i class="fas fa-file-excel"></i>
                <h4>Planilha de Usuários</h4>
                <p>Exportar dados completos</p>
                <button class="btn-download" onclick="exportUsersToExcel()">Exportar Excel</button>
            </div>
            <div class="report-card">
                <i class="fas fa-chart-pie"></i>
                <h4>Dashboard Executivo</h4>
                <p>Visualização completa</p>
                <button class="btn-download" onclick="showNotification('Dashboard carregado!', 'success')">Visualizar</button>
            </div>
        `;
    }
}

function exportUsersToExcel() {
    const users = JSON.parse(localStorage.getItem('usersDB')) || [];
    let csv = "ID,Nome,Email,Perfil,Data Cadastro\n";
    users.forEach(user => {
        csv += `${user.id},${user.name},${user.email},${user.profile},${new Date(user.createdAt).toLocaleDateString('pt-BR')}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'usuarios.csv';
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Exportação concluída!', 'success');
}

document.getElementById('saveSettingsBtn')?.addEventListener('click', () => {
    const companyName = document.getElementById('companyName')?.value;
    const supportEmail = document.getElementById('supportEmail')?.value;
    const sessionTimeout = document.getElementById('sessionTimeout')?.value;
    const maintenanceMode = document.getElementById('maintenanceMode')?.checked;
    
    const settings = { companyName, supportEmail, sessionTimeout, maintenanceMode };
    localStorage.setItem('systemSettings', JSON.stringify(settings));
    showNotification('Configurações salvas com sucesso!', 'success');
});

function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('systemSettings'));
    if (settings) {
        if (document.getElementById('companyName')) document.getElementById('companyName').value = settings.companyName || 'CorpSystem';
        if (document.getElementById('supportEmail')) document.getElementById('supportEmail').value = settings.supportEmail || 'suporte@corpsystem.com';
        if (document.getElementById('sessionTimeout')) document.getElementById('sessionTimeout').value = settings.sessionTimeout || '30';
        if (document.getElementById('maintenanceMode')) document.getElementById('maintenanceMode').checked = settings.maintenanceMode || false;
    }
}

loadUsers();
loadActivities();
loadLogs();
loadSettings();
loadAdminProjects();
loadReports();