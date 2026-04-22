const session = JSON.parse(localStorage.getItem('currentSession'));

if (session) {
    document.getElementById('userName').textContent = session.name;
    document.getElementById('profileName').textContent = session.name;
    document.getElementById('profileEmail').textContent = session.email;
    
    const memberDate = new Date(session.loginTime);
    document.getElementById('memberSince').textContent = memberDate.toLocaleDateString('pt-BR');
}

let userProjects = JSON.parse(localStorage.getItem('userProjects')) || [
    { id: 1, name: 'E-commerce Platform', icon: 'fa-shopping-cart', progress: 65, status: 'Em andamento' },
    { id: 2, name: 'Mobile App', icon: 'fa-mobile-alt', progress: 80, status: 'Em andamento' },
    { id: 3, name: 'Dashboard Analytics', icon: 'fa-chart-line', progress: 45, status: 'Em andamento' },
    { id: 4, name: 'API Integration', icon: 'fa-plug', progress: 95, status: 'Quase pronto' }
];

let userTasks = JSON.parse(localStorage.getItem('userTasks')) || [
    { id: 1, title: 'Revisar código do frontend', dueDate: 'Hoje', priority: 'high', completed: false },
    { id: 2, title: 'Preparar apresentação', dueDate: 'Amanhã', priority: 'medium', completed: false },
    { id: 3, title: 'Atualizar documentação', dueDate: 'Quarta', priority: 'low', completed: true },
    { id: 4, title: 'Reunião com cliente', dueDate: 'Hoje, 15:00', priority: 'high', completed: false }
];

function saveUserData() {
    localStorage.setItem('userProjects', JSON.stringify(userProjects));
    localStorage.setItem('userTasks', JSON.stringify(userTasks));
}

const navLinks = document.querySelectorAll('.nav-link');
const pages = ['dashboard', 'projects', 'tasks', 'documents', 'messages', 'profile'];

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.getAttribute('data-page');
        
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        pages.forEach(p => {
            const pageEl = document.getElementById(`${p}Page`);
            if (pageEl) pageEl.classList.remove('active');
        });
        
        const activePage = document.getElementById(`${page}Page`);
        if (activePage) activePage.classList.add('active');
        
        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle) {
            pageTitle.textContent = link.querySelector('span').textContent;
        }
    });
});

function loadProjects() {
    const projectsGrid = document.getElementById('projectsGrid');
    if (projectsGrid) {
        projectsGrid.innerHTML = userProjects.map(project => `
            <div class="project-card" data-project-id="${project.id}">
                <i class="fas ${project.icon}"></i>
                <h4>${project.name}</h4>
                <p>Progresso: ${project.progress}%</p>
                <div class="progress-bar">
                    <div class="progress" style="width: ${project.progress}%"></div>
                </div>
                <span class="project-status">${project.status}</span>
                <div class="action-buttons" style="margin-top: 15px;">
                    <button onclick="editProject(${project.id})"><i class="fas fa-edit"></i> Editar</button>
                    <button onclick="deleteProject(${project.id})"><i class="fas fa-trash"></i> Excluir</button>
                </div>
            </div>
        `).join('');
        
        document.getElementById('activeProjects').textContent = userProjects.length;
        document.getElementById('totalProjectsCount').textContent = userProjects.length;
    }
}

function loadTasks() {
    const tasksContainer = document.getElementById('tasksContainer');
    if (tasksContainer) {
        const pendingTasks = userTasks.filter(t => !t.completed).length;
        document.getElementById('pendingTasks').textContent = pendingTasks;
        document.getElementById('completedTasks').textContent = userTasks.filter(t => t.completed).length;
        
        tasksContainer.innerHTML = userTasks.map(task => `
            <div class="task-item" data-task-id="${task.id}">
                <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
                <div>
                    <strong>${task.title}</strong>
                    <p>${task.dueDate}</p>
                </div>
                <span class="priority ${task.priority}">${task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Média' : 'Baixa'}</span>
                <button onclick="deleteTask(${task.id})" style="background:none;border:none;color:#e74c3c;cursor:pointer;"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');
    }
}

function loadRecentProjects() {
    const recentProjectsList = document.getElementById('recentProjectsList');
    if (recentProjectsList) {
        recentProjectsList.innerHTML = userProjects.slice(0, 3).map(project => `
            <div class="project-item">
                <div class="project-icon"><i class="fas ${project.icon}"></i></div>
                <div class="project-details">
                    <h4>${project.name}</h4>
                    <p>Última atualização: há 2 horas</p>
                    <div class="progress-bar"><div class="progress" style="width: ${project.progress}%"></div></div>
                </div>
                <span class="project-status">${project.status}</span>
            </div>
        `).join('');
    }
}

function loadUpcomingTasks() {
    const upcomingTasksList = document.getElementById('upcomingTasksList');
    if (upcomingTasksList) {
        const pendingTasks = userTasks.filter(t => !t.completed).slice(0, 3);
        upcomingTasksList.innerHTML = pendingTasks.map(task => `
            <div class="task-item">
                <input type="checkbox" onchange="toggleTask(${task.id})">
                <div>
                    <strong>${task.title}</strong>
                    <p>${task.dueDate}</p>
                </div>
                <span class="priority ${task.priority}">${task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Média' : 'Baixa'}</span>
            </div>
        `).join('');
    }
}

function loadDocuments() {
    const documentsGrid = document.getElementById('documentsGrid');
    if (documentsGrid) {
        const documents = [
            { name: 'Manual do Usuário.pdf', size: '2.5 MB', icon: 'fa-file-pdf' },
            { name: 'Relatório Q3.docx', size: '1.2 MB', icon: 'fa-file-word' },
            { name: 'Planilha Dados.xlsx', size: '856 KB', icon: 'fa-file-excel' },
            { name: 'Apresentação.pptx', size: '3.1 MB', icon: 'fa-file-powerpoint' }
        ];
        
        documentsGrid.innerHTML = documents.map(doc => `
            <div class="document-card">
                <i class="fas ${doc.icon}"></i>
                <h4>${doc.name}</h4>
                <p>${doc.size}</p>
                <button class="btn-download" onclick="showNotification('Download iniciado: ${doc.name}', 'success')"><i class="fas fa-download"></i> Download</button>
            </div>
        `).join('');
    }
}

function loadMessages() {
    const messagesList = document.getElementById('messagesList');
    if (messagesList) {
        const messages = [
            { from: 'Equipe de Projetos', message: 'Reunião marcada para amanhã às 10h', time: 'Há 5 minutos', unread: true },
            { from: 'Recursos Humanos', message: 'Documentos para assinatura', time: 'Há 2 horas', unread: false },
            { from: 'TI - Suporte', message: 'Atualização do sistema hoje às 18h', time: 'Há 1 dia', unread: false }
        ];
        
        messagesList.innerHTML = messages.map(msg => `
            <div class="message-item ${msg.unread ? 'unread' : ''}">
                <div class="message-avatar"><i class="fas fa-user-circle"></i></div>
                <div class="message-content">
                    <h4>${msg.from}</h4>
                    <p>${msg.message}</p>
                    <small>${msg.time}</small>
                </div>
            </div>
        `).join('');
    }
}

window.editProject = (id) => {
    const project = userProjects.find(p => p.id === id);
    if (project) {
        const newName = prompt('Novo nome do projeto:', project.name);
        if (newName) {
            project.name = newName;
            const newProgress = prompt('Progresso (0-100):', project.progress);
            if (newProgress && !isNaN(newProgress)) {
                project.progress = Math.min(100, Math.max(0, parseInt(newProgress)));
            }
            saveUserData();
            loadProjects();
            loadRecentProjects();
            showNotification('Projeto atualizado!', 'success');
        }
    }
};

window.deleteProject = (id) => {
    if (confirm('Excluir este projeto?')) {
        userProjects = userProjects.filter(p => p.id !== id);
        saveUserData();
        loadProjects();
        loadRecentProjects();
        showNotification('Projeto excluído!', 'success');
    }
};

window.toggleTask = (id) => {
    const task = userTasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveUserData();
        loadTasks();
        loadUpcomingTasks();
        showNotification(task.completed ? 'Tarefa concluída! 🎉' : 'Tarefa reaberta!', 'success');
    }
};

window.deleteTask = (id) => {
    if (confirm('Excluir esta tarefa?')) {
        userTasks = userTasks.filter(t => t.id !== id);
        saveUserData();
        loadTasks();
        loadUpcomingTasks();
        showNotification('Tarefa excluída!', 'success');
    }
};

document.getElementById('newTaskBtn')?.addEventListener('click', () => {
    const taskTitle = prompt('Digite o título da nova tarefa:');
    if (taskTitle) {
        const dueDate = prompt('Data de entrega (ex: Amanhã, Hoje, etc):', 'Hoje');
        const priority = prompt('Prioridade (alta, media, baixa):', 'media').toLowerCase();
        
        const newTask = {
            id: userTasks.length + 1,
            title: taskTitle,
            dueDate: dueDate || 'Sem data',
            priority: priority === 'alta' ? 'high' : priority === 'media' ? 'medium' : 'low',
            completed: false
        };
        
        userTasks.unshift(newTask);
        saveUserData();
        loadTasks();
        loadUpcomingTasks();
        showNotification('Tarefa adicionada com sucesso!', 'success');
    }
});

document.getElementById('newProjectBtn')?.addEventListener('click', () => {
    const projectName = prompt('Digite o nome do novo projeto:');
    if (projectName) {
        const newProject = {
            id: userProjects.length + 1,
            name: projectName,
            icon: 'fa-code',
            progress: 0,
            status: 'Iniciado'
        };
        
        userProjects.push(newProject);
        saveUserData();
        loadProjects();
        loadRecentProjects();
        showNotification('Projeto criado com sucesso!', 'success');
    }
});

document.getElementById('searchInput')?.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredProjects = userProjects.filter(p => p.name.toLowerCase().includes(searchTerm));
    const projectsGrid = document.getElementById('projectsGrid');
    
    if (projectsGrid && searchTerm) {
        projectsGrid.innerHTML = filteredProjects.map(project => `
            <div class="project-card">
                <i class="fas ${project.icon}"></i>
                <h4>${project.name}</h4>
                <p>Progresso: ${project.progress}%</p>
                <div class="progress-bar"><div class="progress" style="width: ${project.progress}%"></div></div>
                <span class="project-status">${project.status}</span>
            </div>
        `).join('');
    } else if (searchTerm === '') {
        loadProjects();
    }
});

document.getElementById('notificationsBtn')?.addEventListener('click', () => {
    showNotification('Você tem 3 notificações não lidas', 'info');
});

loadProjects();
loadTasks();
loadRecentProjects();
loadUpcomingTasks();
loadDocuments();
loadMessages();
saveUserData();