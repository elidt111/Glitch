// Função para gerar número aleatório
function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ===== SISTEMA DE FÓRUM =====
let posts = JSON.parse(localStorage.getItem('forumPosts') || '[]');

// Mostra/esconde formulário de nova postagem
function toggleNewPost() {
    const form = document.getElementById('new-post-form');
    if (form.style.display === 'none' || form.style.display === '') {
        form.style.display = 'block';
    } else {
        form.style.display = 'none';
        document.getElementById('post-title').value = '';
        document.getElementById('post-content').value = '';
        removeImagePreview();
    }
}

// Preview de imagem
function previewImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('image-preview');
            const img = document.getElementById('preview-img');
            img.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// Remove preview de imagem
function removeImagePreview() {
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('preview-img').src = '';
    document.getElementById('post-image').value = '';
}

// Cria nova postagem
function createPost() {
    const title = document.getElementById('post-title').value.trim();
    const content = document.getElementById('post-content').value.trim();
    const imagePreview = document.getElementById('preview-img').src;
    
    if (!title && !content && !imagePreview) {
        alert('Escreva algo ou adicione uma imagem!');
        return;
    }
    
    const post = {
        id: Date.now(),
        author: currentUser || 'Anônimo',
        title: title || 'Sem título',
        content: content,
        image: imagePreview || null,
        timestamp: new Date().toLocaleString('pt-BR'),
        likes: 0,
        comments: []
    };
    
    posts.unshift(post);
    localStorage.setItem('forumPosts', JSON.stringify(posts));
    
    toggleNewPost();
    renderPosts();
}

// Renderiza postagens
function renderPosts() {
    const container = document.getElementById('forum-posts');
    
    if (posts.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhuma postagem ainda. Seja o primeiro a postar!</p>';
        return;
    }
    
    container.innerHTML = posts.map(post => `
        <div class="forum-post" id="post-${post.id}">
            <div class="post-header">
                <div class="post-author">
                    <div class="author-avatar">${post.author.charAt(0).toUpperCase()}</div>
                    <div class="author-info">
                        <strong>${post.author}</strong>
                        <span class="post-time">${post.timestamp}</span>
                    </div>
                </div>
                <div class="post-menu-container">
                    <button class="post-menu-btn" onclick="togglePostMenu(${post.id})">⋮</button>
                    <div class="post-menu" id="post-menu-${post.id}" style="display: none;">
                        ${post.author === currentUser ? `<button onclick="deletePost(${post.id})"><span>🗑️</span> Deletar</button>` : ''}
                        <button onclick="sharePost(${post.id})"><span>🔗</span> Compartilhar</button>
                    </div>
                </div>
            </div>
            
            <div class="post-body">
                ${post.title !== 'Sem título' ? `<h3 class="post-title">${post.title}</h3>` : ''}
                ${post.content ? `<p class="post-content">${post.content}</p>` : ''}
                ${post.image ? `<img src="${post.image}" alt="Post image" class="post-image">` : ''}
            </div>
            
            <div class="post-actions">
                <button class="action-btn ${post.likedBy && post.likedBy.includes(currentUser) ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                    ❤️ ${post.likes} Curtidas
                </button>
                <button class="action-btn" onclick="toggleComments(${post.id})">
                    💬 ${post.comments.length} Comentários
                </button>
            </div>
            
            <div class="post-comments" id="comments-${post.id}" style="display: none;">
                <div class="comments-list">
                    ${post.comments.map((c, index) => `
                        <div class="comment" id="comment-${post.id}-${index}">
                            <div class="comment-author">
                                <div class="author-avatar-small">${c.author.charAt(0).toUpperCase()}</div>
                                <strong>${c.author}</strong>
                                <span class="comment-time">${c.timestamp}</span>
                            </div>
                            <p class="comment-text">${c.text}</p>
                            <button class="reply-btn" onclick="showReplyForm(${post.id}, ${index}, '${c.author}')">Responder</button>
                            
                            ${c.replies && c.replies.length > 0 ? `
                                <div class="replies-container">
                                    ${c.replies.map(r => `
                                        <div class="reply">
                                            <div class="comment-author">
                                                <div class="author-avatar-small">${r.author.charAt(0).toUpperCase()}</div>
                                                <strong>${r.author}</strong>
                                                <span class="reply-to">respondeu @${r.replyTo}</span>
                                                <span class="comment-time">${r.timestamp}</span>
                                            </div>
                                            <p class="comment-text">${r.text}</p>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : ''}
                            
                            <div class="reply-form" id="reply-form-${post.id}-${index}" style="display: none;">
                                <input type="text" id="reply-input-${post.id}-${index}" placeholder="Escreva uma resposta..." class="input-field">
                                <div class="reply-actions">
                                    <button class="btn-primary btn-small" onclick="addReply(${post.id}, ${index})">Enviar</button>
                                    <button class="btn-cancel btn-small" onclick="hideReplyForm(${post.id}, ${index})">Cancelar</button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="comment-form">
                    <input type="text" id="comment-input-${post.id}" placeholder="Escreva um comentário..." class="input-field">
                    <button class="btn-primary" onclick="addComment(${post.id})">Enviar</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Deleta postagem
function deletePost(postId) {
    if (confirm('Deseja deletar esta postagem?')) {
        posts = posts.filter(p => p.id !== postId);
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        renderPosts();
    }
}

// Toggle do menu de postagem
function togglePostMenu(postId) {
    const menu = document.getElementById(`post-menu-${postId}`);
    const allMenus = document.querySelectorAll('.post-menu');
    
    // Fecha todos os outros menus
    allMenus.forEach(m => {
        if (m.id !== `post-menu-${postId}`) {
            m.style.display = 'none';
        }
    });
    
    // Toggle do menu atual
    if (menu.style.display === 'none' || menu.style.display === '') {
        menu.style.display = 'block';
    } else {
        menu.style.display = 'none';
    }
}

// Compartilhar postagem
function sharePost(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const shareText = `Confira esta postagem: "${post.title}" por ${post.author}`;
    const shareUrl = `${window.location.origin}${window.location.pathname}?post=${postId}`;
    
    // Tenta usar a API nativa de compartilhamento
    if (navigator.share) {
        navigator.share({
            title: post.title,
            text: shareText,
            url: shareUrl
        }).then(() => {
            console.log('Postagem compartilhada!');
        }).catch(err => {
            console.log('Erro ao compartilhar:', err);
            copyShareLink(shareUrl);
        });
    } else {
        // Fallback: copia o link
        copyShareLink(shareUrl);
    }
    
    togglePostMenu(postId);
}

// Copia link de compartilhamento
function copyShareLink(url) {
    const tempInput = document.createElement('input');
    tempInput.value = url;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    alert('Link copiado para a área de transferência!');
}

// Toggle de curtidas
function toggleLike(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    if (!post.likedBy) post.likedBy = [];
    
    const index = post.likedBy.indexOf(currentUser);
    if (index > -1) {
        post.likedBy.splice(index, 1);
        post.likes--;
    } else {
        post.likedBy.push(currentUser);
        post.likes++;
    }
    
    localStorage.setItem('forumPosts', JSON.stringify(posts));
    renderPosts();
}

// Mostra/esconde comentários
function toggleComments(postId) {
    const commentsDiv = document.getElementById(`comments-${postId}`);
    if (commentsDiv.style.display === 'none' || commentsDiv.style.display === '') {
        commentsDiv.style.display = 'block';
    } else {
        commentsDiv.style.display = 'none';
    }
}

// Adiciona comentário
function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const text = input.value.trim();
    
    if (!text) {
        alert('Escreva um comentário!');
        return;
    }
    
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    post.comments.push({
        author: currentUser || 'Anônimo',
        text: text,
        timestamp: new Date().toLocaleString('pt-BR'),
        replies: []
    });
    
    localStorage.setItem('forumPosts', JSON.stringify(posts));
    input.value = '';
    renderPosts();
    toggleComments(postId);
}

// Mostra formulário de resposta
function showReplyForm(postId, commentIndex, authorName) {
    const form = document.getElementById(`reply-form-${postId}-${commentIndex}`);
    const input = document.getElementById(`reply-input-${postId}-${commentIndex}`);
    
    // Esconde outros formulários de resposta abertos
    document.querySelectorAll('.reply-form').forEach(f => f.style.display = 'none');
    
    form.style.display = 'block';
    input.focus();
    input.placeholder = `Respondendo @${authorName}...`;
}

// Esconde formulário de resposta
function hideReplyForm(postId, commentIndex) {
    const form = document.getElementById(`reply-form-${postId}-${commentIndex}`);
    const input = document.getElementById(`reply-input-${postId}-${commentIndex}`);
    form.style.display = 'none';
    input.value = '';
}

// Adiciona resposta a um comentário
function addReply(postId, commentIndex) {
    const input = document.getElementById(`reply-input-${postId}-${commentIndex}`);
    const text = input.value.trim();
    
    if (!text) {
        alert('Escreva uma resposta!');
        return;
    }
    
    const post = posts.find(p => p.id === postId);
    if (!post || !post.comments[commentIndex]) return;
    
    const comment = post.comments[commentIndex];
    
    if (!comment.replies) {
        comment.replies = [];
    }
    
    comment.replies.push({
        author: currentUser || 'Anônimo',
        text: text,
        timestamp: new Date().toLocaleString('pt-BR'),
        replyTo: comment.author
    });
    
    localStorage.setItem('forumPosts', JSON.stringify(posts));
    hideReplyForm(postId, commentIndex);
    renderPosts();
    toggleComments(postId);
}

// Parser de dados que aceita múltiplos tipos (ex: "3d8+2d6+5d12+8")
function parseAndRoll(input) {
    // Remove espaços
    input = input.toLowerCase().replace(/\s/g, '');
    
    // Regex para encontrar todos os dados (XdY) e modificadores (+Z ou -Z)
    const diceRegex = /(\d+)d(\d+)/g;
    const modifierRegex = /(?:^|[+-])(\d+)(?![d\d])/g;
    
    let diceMatches = [...input.matchAll(diceRegex)];
    
    if (diceMatches.length === 0) {
        return null;
    }
    
    let total = 0;
    let rollDetails = [];
    let firstRoll = null; // Para críticos (primeiro dado rolado)
    
    // Rola cada grupo de dados
    for (let match of diceMatches) {
        const qtdDados = parseInt(match[1]);
        const faces = parseInt(match[2]);
        let subtotal = 0;
        let rolls = [];
        
        for (let i = 0; i < qtdDados; i++) {
            const roll = getRandomInt(1, faces);
            subtotal += roll;
            rolls.push(roll);
            
            // Guarda o primeiro dado para críticos
            if (firstRoll === null && faces === 20) {
                firstRoll = roll;
            }
        }
        
        total += subtotal;
        rollDetails.push({
            qty: qtdDados,
            faces: faces,
            rolls: rolls,
            subtotal: subtotal
        });
    }
    
    // Encontra modificadores numéricos (números que não fazem parte de XdY)
    let modificador = 0;
    let modifierMatches = [...input.matchAll(modifierRegex)];
    
    for (let match of modifierMatches) {
        const index = match.index;
        const value = parseInt(match[1]);
        
        // Verifica se tem sinal de menos antes
        if (index > 0 && input[index - 1] === '-') {
            modificador -= value;
        } else {
            modificador += value;
        }
    }
    
    total += modificador;
    
    // Retorna objeto com informações detalhadas
    return {
        total: total,
        rollDetails: rollDetails,
        modificador: modificador,
        natural: firstRoll // Usado para críticos (se houver d20)
    };
}

// Função para gerar confetes
function generateConfetti() {
    const confettiCount = 50;
    const container = document.body; // Usa o body para garantir que apareça em qualquer lugar
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '0px';
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.backgroundColor = ['#00ff00', '#00ff88', '#00ffff', '#ffff00'][Math.floor(Math.random() * 4)];
        container.appendChild(confetti);
        
        // Remove confete após animação
        setTimeout(() => confetti.remove(), 3000);
    }
}

// Função Visual de Rolar Dado
function rollDiceFromInput(overrideString = null) {
    const inputElement = document.getElementById('dice-input');
    const displayElement = document.getElementById('dice-result');
    
    // Se tiver um override (clique no botão de ataque salvo), usa ele, senão pega do input
    const command = overrideString || inputElement.value;

    if (!command) return;

    // Adiciona animação
    displayElement.classList.add('shaking');
    displayElement.innerText = "...";
    displayElement.classList.remove('critical-success', 'critical-failure');

    // Simula tempo de rolagem
    setTimeout(() => {
        const result = parseAndRoll(command);
        
        displayElement.classList.remove('shaking');
        
        if (result !== null) {
            // Monta o texto detalhado com todos os dados rolados
            let detailText = '';
            
            // Adiciona os detalhes de cada grupo de dados
            for (let i = 0; i < result.rollDetails.length; i++) {
                const detail = result.rollDetails[i];
                if (i > 0) detailText += ' + ';
                
                // Se tiver apenas 1 dado, mostra só o valor
                if (detail.qty === 1) {
                    detailText += `${detail.rolls[0]}`;
                } else {
                    // Se tiver múltiplos dados, mostra (valor1+valor2+...)
                    detailText += `(${detail.rolls.join('+')})`;
                }
            }
            
            // Adiciona o modificador se houver
            if (result.modificador > 0) {
                detailText += ` + ${result.modificador}`;
            } else if (result.modificador < 0) {
                detailText += ` - ${Math.abs(result.modificador)}`;
            }
            
            displayElement.innerHTML = `<span class="result-main">${result.total}</span><span class="result-detail">${detailText}</span>`;
            
            // Pega o nome do personagem
            const characterName = document.getElementById('character-name-input')?.value || 'Anônimo';
            
            // Registra no chat de dados com formato melhorado
            let logMessage = `${characterName} rolou ${command} = ${detailText} = ${result.total}`;
            let logType = 'roll';
            
            // Verifica crítico apenas se houver d20
            if (result.natural !== null) {
                if (result.natural === 20) {
                    displayElement.classList.add('critical-success');
                    generateConfetti();
                    logMessage += ' (CRÍTICO POSITIVO!)';
                    logType = 'success';
                } else if (result.natural === 1) {
                    displayElement.classList.add('critical-failure');
                    logMessage += ' (CRÍTICO NEGATIVO!)';
                    logType = 'failure';
                }
            }
            
            addDiceLog(logMessage, logType);
        } else {
            displayElement.innerText = "ERR";
            alert("Formato inválido! Use algo como '1d20', '2d6+3', '3d8+2d6+5'.");
        }
    }, 500);
}

// Sistema de Salvar Ataques
function saveAttack() {
    const nameInput = document.getElementById('attack-name');
    const diceInput = document.getElementById('attack-dice');
    const list = document.getElementById('attack-list');

    if (nameInput.value === "" || diceInput.value === "") {
        alert("Preencha o nome e o dado do ataque.");
        return;
    }

    // Cria o elemento da lista
    const li = document.createElement('li');
    
    // Captura os valores ANTES de limpar os inputs
    const attackName = nameInput.value;
    const attackDice = diceInput.value;
    
    // Cria o texto descritivo
    const span = document.createElement('span');
    span.innerHTML = `<strong>${attackName}</strong>: ${attackDice}`;
    
    // Botão de Rolar este ataque específico
    const btnRoll = document.createElement('button');
    btnRoll.innerText = "Rolar";
    btnRoll.onclick = function() {
        // Usa o valor capturado (não o input que foi limpo)
        document.getElementById('dice-input').value = attackDice;
        rollDiceFromInput(attackDice);
    };

    // Botão de Excluir
    const btnDel = document.createElement('button');
    btnDel.innerText = "X";
    btnDel.style.borderColor = "red";
    btnDel.style.color = "red";
    btnDel.style.marginLeft = "5px";
    btnDel.onclick = function() {
        list.removeChild(li);
    };

    const containerBtns = document.createElement('div');
    containerBtns.appendChild(btnRoll);
    containerBtns.appendChild(btnDel);

    li.appendChild(span);
    li.appendChild(containerBtns);
    list.appendChild(li);

    // Limpar inputs
    nameInput.value = "";
    diceInput.value = "";
}

// Detectar "Enter" no input de dados para rolar automaticamente
document.getElementById('dice-input').addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        rollDiceFromInput();
    }
});

// Função para rolar perícia
function rollSkill(button) {
    // Encontra o skill-row pai do botão
    const skillRow = button.closest('.skill-row');
    
    // Pega o input de bônus
    const bonusInput = skillRow.querySelector('.bonus-input');
    const bonus = bonusInput ? parseInt(bonusInput.value) || 0 : 0;
    
    // Pega o bonus extra (se for perícia Plus)
    const bonusExtra = skillRow.querySelector('.bonus-extra');
    const extraBonus = bonusExtra ? parseInt(bonusExtra.value) || 0 : 0;
    
    // Soma os dois bônus
    const totalBonus = bonus + extraBonus;
    
    // Monta a string de rolagem: 1d20 + bônus total
    const rollString = `1d20${totalBonus > 0 ? '+' + totalBonus : ''}`;
    
    // Executa a rolagem (vai mostrar no display principal)
    rollDiceFromInput(rollString);
}

// ===== SISTEMA DE LOGIN E NAVEGAÇÃO =====
let currentUser = null;
let tempCharacterPhoto = null; // Armazena foto temporária durante criação

function loginForm() {
    const user = document.getElementById('login-user-input').value;
    const pass = document.getElementById('login-pass-input').value;
    
    if (user && pass) {
        // Mostra o perfil no navbar
        showProfile(user);
        // Limpa os inputs
        document.getElementById('login-user-input').value = '';
        document.getElementById('login-pass-input').value = '';
        switchTab('campanhas');
        // Verifica se há convite na URL
        checkInviteCode();
    } else {
        alert('Por favor, preencha usuário e senha');
    }
}

function loginGoogle() {
    // Simula login com Google
    const user = 'Usuario_Google_' + Math.random().toString(36).substring(7);
    showProfile(user);
    switchTab('campanhas');
}

function loginApple() {
    // Simula login com Apple
    const user = 'Usuario_Apple_' + Math.random().toString(36).substring(7);
    showProfile(user);
    switchTab('campanhas');
}

function login() {
    const user = document.getElementById('login-user-input')?.value;
    const pass = document.getElementById('login-pass-input')?.value;

    if (user && pass) {
        showProfile(user);
    }
}

function logout() {
    currentUser = null;
    hideProfile();
    switchTab('login');
}

// Funções para alternar entre login e registro
function showRegisterForm() {
    document.getElementById('register-box').style.display = 'block';
    document.getElementById('login-form-box').style.display = 'none';
}

function showLoginForm() {
    document.getElementById('register-box').style.display = 'none';
    document.getElementById('login-form-box').style.display = 'block';
}

function registerForm() {
    const user = document.getElementById('register-user-input').value;
    const email = document.getElementById('register-email-input').value;
    const pass = document.getElementById('register-pass-input').value;
    const passConfirm = document.getElementById('register-pass-confirm-input').value;
    
    if (!user || !email || !pass || !passConfirm) {
        alert('Por favor, preencha todos os campos');
        return;
    }
    
    if (pass !== passConfirm) {
        alert('As senhas não coincidem');
        return;
    }
    
    if (pass.length < 6) {
        alert('A senha deve ter pelo menos 6 caracteres');
        return;
    }
    
    // Simula criação de conta
    showProfile(user);
    
    // Limpa os campos
    document.getElementById('register-user-input').value = '';
    document.getElementById('register-email-input').value = '';
    document.getElementById('register-pass-input').value = '';
    document.getElementById('register-pass-confirm-input').value = '';
    
    showLoginForm();
    switchTab('campanhas');
}

// Mostra o perfil no navbar
function showProfile(user) {
    currentUser = user;
    const profileContainer = document.getElementById('profile-container');
    const loginBtn = document.getElementById('navbar-login-btn');
    const avatar = document.getElementById('profile-avatar');
    const nameEl = document.getElementById('profile-name');

    if (profileContainer && loginBtn && avatar && nameEl) {
        // Gera avatar simples com iniciais via ui-avatars
        const initials = user.split(' ').map(s => s[0]).join('').substring(0,2).toUpperCase();
        avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=111&color=fff`;
        nameEl.textContent = user;
        profileContainer.style.display = 'flex';
        loginBtn.style.display = 'none';
        const dropdown = document.getElementById('profile-dropdown');
        if (dropdown) dropdown.style.display = 'none';
        
        // Atualiza badge de notificações
        updateNotificationBadge();
        
        // Cria alguns amigos de teste na primeira vez
        if (friends.length === 0) {
            createTestFriends();
        }
    }
}

function hideProfile() {
    const profileContainer = document.getElementById('profile-container');
    const loginBtn = document.getElementById('navbar-login-btn');
    const dropdown = document.getElementById('profile-dropdown');
    if (profileContainer) profileContainer.style.display = 'none';
    if (loginBtn) loginBtn.style.display = 'flex';
    if (dropdown) dropdown.style.display = 'none';
}

function toggleProfileDropdown(event) {
    event.stopPropagation();
    const dropdown = document.getElementById('profile-dropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
}

function openProfile() {
    // Fecha dropdown e vai para a aba de perfil
    const dropdown = document.getElementById('profile-dropdown');
    if (dropdown) dropdown.style.display = 'none';
    switchTab('perfil');
    loadProfileSettings();
}

function openSettings() {
    openProfile();
}

// ===== SISTEMA DE CONFIGURAÇÕES DE PERFIL =====
function loadProfileSettings() {
    if (!currentUser) return;
    
    // Aguarda um pouco para garantir que os elementos foram renderizados
    setTimeout(() => {
        try {
            // Carrega avatar
            const avatar = localStorage.getItem('userAvatar');
            const settingsAvatar = document.getElementById('settings-avatar');
            if (settingsAvatar) {
                if (avatar) {
                    settingsAvatar.src = avatar;
                } else {
                    const initials = currentUser.split(' ').map(s => s[0]).join('').substring(0,2).toUpperCase();
                    settingsAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=111&color=fff&size=150`;
                }
            }
            
            // Carrega informações
            const usernameInput = document.getElementById('settings-username');
            const emailInput = document.getElementById('settings-email');
            const bioInput = document.getElementById('settings-bio');
            
            if (usernameInput) usernameInput.value = currentUser;
            if (emailInput) emailInput.value = localStorage.getItem('userEmail') || '';
            if (bioInput) bioInput.value = localStorage.getItem('userBio') || '';
            
            // Carrega tema
            const theme = localStorage.getItem('theme') || 'dark';
            const themeInput = document.querySelector(`input[name="theme"][value="${theme}"]`);
            if (themeInput) themeInput.checked = true;
            
            // Carrega esquema de cores
            const colorScheme = localStorage.getItem('colorScheme') || 'blue';
            const colorInput = document.querySelector(`input[name="color-scheme"][value="${colorScheme}"]`);
            if (colorInput) colorInput.checked = true;
            
            // Carrega preferências
            const notifRolls = document.getElementById('notif-rolls');
            const notifSound = document.getElementById('notif-sound');
            const privacyProfile = document.getElementById('privacy-profile');
            const privacyCampaigns = document.getElementById('privacy-campaigns');
            
            if (notifRolls) notifRolls.checked = localStorage.getItem('notif-rolls') !== 'false';
            if (notifSound) notifSound.checked = localStorage.getItem('notif-sound') !== 'false';
            if (privacyProfile) privacyProfile.checked = localStorage.getItem('privacy-profile') !== 'false';
            if (privacyCampaigns) privacyCampaigns.checked = localStorage.getItem('privacy-campaigns') === 'true';
            
            // Carrega conquistas
            loadUserAchievements();
        } catch (error) {
            console.error('Erro ao carregar configurações:', error);
        }
    }, 100);
}

function selectAvatar() {
    document.getElementById('avatar-file-input').click();
}

function uploadAvatar(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione uma imagem válida');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarUrl = e.target.result;
        localStorage.setItem('userAvatar', avatarUrl);
        
        // Atualiza todos os avatares
        document.getElementById('settings-avatar').src = avatarUrl;
        document.getElementById('profile-avatar').src = avatarUrl;
    };
    reader.readAsDataURL(file);
}

function removeAvatar() {
    if (!confirm('Deseja remover sua foto de perfil?')) return;
    
    localStorage.removeItem('userAvatar');
    const initials = currentUser.split(' ').map(s => s[0]).join('').substring(0,2).toUpperCase();
    const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=111&color=fff&size=150`;
    
    document.getElementById('settings-avatar').src = defaultAvatar;
    document.getElementById('profile-avatar').src = defaultAvatar;
}

function saveUserInfo() {
    const email = document.getElementById('settings-email').value;
    const bio = document.getElementById('settings-bio').value;
    
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userBio', bio);
    
    alert('Informações salvas com sucesso!');
}

function changeTheme(theme) {
    localStorage.setItem('theme', theme);
    document.body.setAttribute('data-theme', theme);
    
    if (theme === 'light') {
        // Modo claro moderno e elegante
        document.documentElement.style.setProperty('--bg-color', '#f0f4f8');
        document.documentElement.style.setProperty('--panel-bg', '#ffffff');
        document.documentElement.style.setProperty('--text-color', '#1a202c');
        document.documentElement.style.setProperty('--border-color', '#e2e8f0');
        
        // Cores neon adaptadas para modo claro
        document.documentElement.style.setProperty('--neon-cyan', '#0891b2');
        document.documentElement.style.setProperty('--neon-blue', '#2563eb');
        document.documentElement.style.setProperty('--neon-orange', '#ea580c');
        
        // Sombras suaves
        document.documentElement.style.setProperty('--shadow-sm', '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)');
        document.documentElement.style.setProperty('--shadow-md', '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)');
        document.documentElement.style.setProperty('--shadow-lg', '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)');
        
        // Gradientes suaves
        document.documentElement.style.setProperty('--gradient-bg', 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)');
        document.documentElement.style.setProperty('--gradient-light', 'linear-gradient(to bottom, #ffffff, #f7fafc)');
    } else {
        // Modo escuro original
        document.documentElement.style.setProperty('--bg-color', '#0d0d0d');
        document.documentElement.style.setProperty('--panel-bg', '#141414');
        document.documentElement.style.setProperty('--text-color', '#eee');
        document.documentElement.style.setProperty('--border-color', '#333');
        
        // Cores neon originais
        document.documentElement.style.setProperty('--neon-cyan', '#00e5ff');
        document.documentElement.style.setProperty('--neon-blue', '#0077ff');
        document.documentElement.style.setProperty('--neon-orange', '#ff9100');
        
        // Sombras para modo escuro
        document.documentElement.style.setProperty('--shadow-sm', '0 1px 3px 0 rgba(0, 0, 0, 0.5)');
        document.documentElement.style.setProperty('--shadow-md', '0 4px 6px -1px rgba(0, 0, 0, 0.5)');
        document.documentElement.style.setProperty('--shadow-lg', '0 10px 15px -3px rgba(0, 0, 0, 0.7)');
        
        document.documentElement.style.setProperty('--gradient-bg', 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)');
        document.documentElement.style.setProperty('--gradient-light', 'linear-gradient(to bottom, #1a1a1a, #0d0d0d)');
    }
}

function changeColorScheme(scheme) {
    localStorage.setItem('colorScheme', scheme);
    
    if (scheme === 'pink') {
        // Rosa claro / Pink pastel
        document.documentElement.style.setProperty('--neon-cyan', '#ffb3d9');
        document.documentElement.style.setProperty('--neon-blue', '#ff69b4');
        document.documentElement.style.setProperty('--neon-orange', '#ff85c2');
    } else {
        // Azul neon (padrão)
        document.documentElement.style.setProperty('--neon-cyan', '#00e5ff');
        document.documentElement.style.setProperty('--neon-blue', '#0077ff');
        document.documentElement.style.setProperty('--neon-orange', '#ff9100');
    }
}

function clearAllData() {
    if (!confirm('ATENÇÃO: Isso irá apagar TODOS os seus dados (campanhas, personagens, configurações). Deseja continuar?')) return;
    if (!confirm('Tem certeza absoluta? Esta ação não pode ser desfeita!')) return;
    
    localStorage.clear();
    alert('Todos os dados foram apagados. Você será redirecionado para a tela de login.');
    logout();
}

// Carrega tema e esquema de cores ao iniciar
window.addEventListener('load', function() {
    const theme = localStorage.getItem('theme') || 'dark';
    const colorScheme = localStorage.getItem('colorScheme') || 'blue';
    changeTheme(theme);
    changeColorScheme(colorScheme);
});

// Fecha dropdown de perfil ao clicar fora
window.addEventListener('click', function(event) {
    const dropdown = document.getElementById('profile-dropdown');
    if (dropdown && !event.target.closest('.profile-container')) {
        dropdown.style.display = 'none';
    }
    
    // Fecha menus de postagem ao clicar fora
    if (!event.target.closest('.post-menu-container')) {
        document.querySelectorAll('.post-menu').forEach(menu => {
            menu.style.display = 'none';
        });
    }
});

function switchTab(tabName) {
    // Remove active de todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active de todos os botões
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mapeia os nomes das abas
    const tabMap = {
        'login': 'tab-login',
        'campanhas': 'tab-campanhas',
        'personagens': 'tab-personagens',
        'dados': 'tab-dados',
        'forum': 'tab-forum',
        'ficha': 'tab-ficha',
        'perfil': 'tab-perfil',
        'configuracoes': 'tab-configuracoes',
        'notificacoes': 'tab-notificacoes',
        'amigos': 'tab-amigos',
        'mensagens': 'tab-mensagens'
    };
    
    // Ativa a aba correta
    const tabId = tabMap[tabName] || 'tab-ficha';
    const tabElement = document.getElementById(tabId);
    if (tabElement) {
        tabElement.classList.add('active');
    }
    
    // Ativa o botão correto
    if (event && event.target && tabName !== 'login') {
        event.target.classList.add('active');
    }
    
    // Renderiza dados quando muda para certas abas
    if (tabName === 'campanhas') renderCampaigns();
    if (tabName === 'personagens') renderCharacters();
    if (tabName === 'configuracoes') loadConfigInfo();
    if (tabName === 'forum') renderPosts();
    if (tabName === 'notificacoes') loadNotifications();
    if (tabName === 'amigos') loadFriends();
    if (tabName === 'mensagens') loadConversations();
}

// Inicializa as listas ao carregar a página
window.addEventListener('load', function() {
    renderCampaigns();
    renderCharacters();
    
    // Melhorias para mobile
    initMobileOptimizations();
});

// Otimizações para mobile
function initMobileOptimizations() {
    // Detecta se é mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
        // Adiciona classe mobile ao body
        document.body.classList.add('mobile-device');
        
        // Previne zoom duplo ao tocar em botões
        let lastTouchEnd = 0;
        document.addEventListener('touchend', function(event) {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                event.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
        
        // Melhora scroll em modais
        document.querySelectorAll('.modal-content').forEach(modal => {
            modal.style.webkitOverflowScrolling = 'touch';
        });
    }
    
    // Fecha dropdown ao clicar fora (mobile)
    document.addEventListener('click', function(event) {
        const dropdown = document.getElementById('profile-dropdown');
        const profileBtn = document.querySelector('.navbar-profile-btn');
        
        if (dropdown && profileBtn && !profileBtn.contains(event.target) && !dropdown.contains(event.target)) {
            dropdown.style.display = 'none';
        }
    });
}

// ===== MENU HAMBURGUER MOBILE =====
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const overlay = document.getElementById('mobile-menu-overlay');
    const toggle = document.querySelector('.mobile-menu-toggle');
    
    menu.classList.toggle('active');
    overlay.classList.toggle('active');
    toggle.classList.toggle('active');
    
    // Previne scroll quando menu aberto
    if (menu.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

function closeMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const overlay = document.getElementById('mobile-menu-overlay');
    const toggle = document.querySelector('.mobile-menu-toggle');
    
    menu.classList.remove('active');
    overlay.classList.remove('active');
    toggle.classList.remove('active');
    document.body.style.overflow = '';
}

// Atualiza badges no menu mobile
function updateMobileBadges() {
    const messagesCount = document.getElementById('messages-badge')?.innerText || '0';
    const notificationsCount = document.getElementById('notifications-badge')?.innerText || '0';
    
    const mobileMsgBadge = document.getElementById('mobile-messages-badge');
    const mobileNotifBadge = document.getElementById('mobile-notifications-badge');
    
    if (mobileMsgBadge) {
        mobileMsgBadge.innerText = messagesCount;
        mobileMsgBadge.style.display = messagesCount !== '0' ? 'inline' : 'none';
    }
    
    if (mobileNotifBadge) {
        mobileNotifBadge.innerText = notificationsCount;
        mobileNotifBadge.style.display = notificationsCount !== '0' ? 'inline' : 'none';
    }
}

// Função para adicionar mensagens no chat de dados
function addDiceLog(message, type = 'roll') {
    const diceLog = document.getElementById('dice-log');
    const timestamp = new Date().toLocaleTimeString('pt-BR');
    
    const messageEl = document.createElement('div');
    messageEl.className = `dice-message ${type}`;
    
    if (type === 'roll') {
        // Para rolagens, mostra só o horário e a mensagem (que já contém o nome do personagem)
        messageEl.innerHTML = `<span class="dice-timestamp">${timestamp}</span> ${message}`;
    } else if (currentUser && type !== 'info') {
        messageEl.innerHTML = `<span class="dice-timestamp">${timestamp}</span><span class="dice-user">${currentUser}:</span> ${message}`;
    } else {
        messageEl.innerHTML = `<span class="dice-timestamp">${timestamp}</span> ${message}`;
    }
    
    diceLog.appendChild(messageEl);
    diceLog.scrollTop = diceLog.scrollHeight;
}

// ===== SISTEMA DE CAMPANHAS =====
let campaigns = JSON.parse(localStorage.getItem('campaigns')) || [];
let friends = JSON.parse(localStorage.getItem('friends')) || [];
let friendRequests = JSON.parse(localStorage.getItem('friendRequests')) || [];
let campaignInvites = JSON.parse(localStorage.getItem('campaignInvites')) || [];
let conversations = JSON.parse(localStorage.getItem('conversations')) || [];
let currentChatUser = null;

function showCreateCampaign() {
    document.getElementById('create-campaign-form').style.display = 'block';
    loadFriendsForInvite();
}

function hideCreateCampaign() {
    document.getElementById('create-campaign-form').style.display = 'none';
}

// Carrega lista de amigos para convidar
function loadFriendsForInvite() {
    const container = document.getElementById('friends-invite-list');
    if (!container) return;

    if (friends.length === 0) {
        container.innerHTML = '<p class="empty-state-small">Nenhum amigo para convidar</p>';
        return;
    }

    container.innerHTML = friends.map(friend => `
        <label class="friend-invite-item">
            <input type="checkbox" class="friend-invite-checkbox" value="${friend.username}">
            <img src="${friend.avatar}" alt="${friend.username}" class="friend-invite-avatar">
            <span>${friend.username}</span>
        </label>
    `).join('');
}

function createCampaign() {
    const name = document.getElementById('campaign-name').value;
    const desc = document.getElementById('campaign-desc').value;
    
    if (!name) {
        alert('Digite um nome para a campanha');
        return;
    }
    
    const campaign = {
        id: Date.now(),
        name: name,
        desc: desc,
        owner: currentUser,
        created: new Date().toLocaleDateString('pt-BR'),
        members: [currentUser],
        characters: [],
        players: [{ username: currentUser, joinedAt: new Date().toISOString() }],
        inviteCode: generateInviteCode()
    };
    
    campaigns.push(campaign);
    localStorage.setItem('campaigns', JSON.stringify(campaigns));
    
    // Enviar convites para amigos selecionados
    const selectedFriends = Array.from(
        document.querySelectorAll('.friend-invite-checkbox:checked')
    ).map(cb => cb.value);

    selectedFriends.forEach(friendUsername => {
        const invite = {
            id: Date.now() + Math.random(),
            from: currentUser,
            to: friendUsername,
            campaignId: campaign.id,
            campaignName: campaign.name,
            status: 'pending',
            timestamp: new Date().toISOString()
        };
        campaignInvites.push(invite);
    });

    if (selectedFriends.length > 0) {
        localStorage.setItem('campaignInvites', JSON.stringify(campaignInvites));
        alert(`Campanha criada! ${selectedFriends.length} convite(s) enviado(s).`);
    }
    
    document.getElementById('campaign-name').value = '';
    document.getElementById('campaign-desc').value = '';
    hideCreateCampaign();
    renderCampaigns();
}

function renderCampaigns() {
    const list = document.getElementById('campaigns-list');
    
    if (campaigns.length === 0) {
        list.innerHTML = '<p class="empty-state">Nenhuma campanha criada. Clique em "+ Criar Campanha"</p>';
        return;
    }
    
    list.innerHTML = campaigns.map(c => {
        const members = c.members || [c.owner];
        const characters = c.characters || [];
        
        return `
        <div class="item-card campaign-card">
            <h3>${c.name}</h3>
            <p><strong>Mestre:</strong> ${c.owner}</p>
            <p><strong>Criada:</strong> ${c.created}</p>
            <p>${c.desc}</p>
            
            <div class="campaign-info">
                <div class="campaign-members">
                    <h4>👥 Membros (${members.length})</h4>
                    <div class="members-list">
                        ${members.map(m => `<span class="member-tag">${m}</span>`).join('')}
                    </div>
                </div>
                
                <div class="campaign-characters">
                    <h4>🎭 Personagens (${characters.length})</h4>
                    <div class="characters-list">
                        ${characters.length > 0 ? characters.map(ch => `<span class="character-tag">${ch.name} (${ch.player})</span>`).join('') : '<span class="empty-tag">Nenhum personagem</span>'}
                    </div>
                </div>
            </div>
            
            <div class="item-card-buttons">
                <button class="btn-small" onclick="manageCampaign(${c.id})">Gerenciar</button>
                <button class="btn-small" onclick="openInviteFriendsModal(${c.id})">Convidar Amigos</button>
                <button class="btn-small" onclick="editCampaign(${c.id})">Editar</button>
                <button class="btn-small delete" onclick="deleteCampaign(${c.id})">Deletar</button>
            </div>
        </div>
    `;
    }).join('');
}

function editCampaign(id) {
    const campaign = campaigns.find(c => c.id === id);
    if (campaign) {
        document.getElementById('campaign-name').value = campaign.name;
        document.getElementById('campaign-desc').value = campaign.desc;
        document.getElementById('create-campaign-form').dataset.editId = id;
        showCreateCampaign();
    }
}

// Abre modal para convidar amigos para uma campanha
function openInviteFriendsModal(campaignId) {
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) return;

    if (friends.length === 0) {
        alert('Você ainda não tem amigos para convidar. Adicione amigos primeiro!');
        return;
    }

    // Cria o modal
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'invite-friends-modal';
    
    // Filtra amigos que já estão na campanha ou já foram convidados
    const campaignMembers = campaign.members || [campaign.owner];
    const campaignPlayers = campaign.players || [];
    const existingMembers = [...campaignMembers, ...campaignPlayers.map(p => p.username)];
    
    const pendingInvites = campaignInvites.filter(
        inv => inv.campaignId === campaignId && inv.status === 'pending'
    ).map(inv => inv.to);
    
    const availableFriends = friends.filter(
        f => !existingMembers.includes(f.username) && !pendingInvites.includes(f.username)
    );

    if (availableFriends.length === 0) {
        alert('Todos os seus amigos já estão nesta campanha ou foram convidados!');
        return;
    }

    modal.innerHTML = `
        <div class="modal-content invite-modal">
            <div class="modal-header">
                <h2>Convidar Amigos para "${campaign.name}"</h2>
                <button class="modal-close" onclick="closeInviteFriendsModal()">&times;</button>
            </div>
            <div class="modal-body">
                <p class="modal-description">Selecione os amigos que deseja convidar:</p>
                <div class="invite-friends-list" id="modal-invite-list">
                    ${availableFriends.map(friend => `
                        <label class="friend-invite-item">
                            <input type="checkbox" class="friend-invite-checkbox" value="${friend.username}" data-campaign-id="${campaignId}">
                            <img src="${friend.avatar}" alt="${friend.username}" class="friend-invite-avatar">
                            <span>${friend.username}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-primary" onclick="sendCampaignInvites(${campaignId})">Enviar Convites</button>
                <button class="btn-secondary" onclick="closeInviteFriendsModal()">Cancelar</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    
    // Fecha modal ao clicar fora
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeInviteFriendsModal();
        }
    });
}

// Fecha o modal de convite de amigos
function closeInviteFriendsModal() {
    const modal = document.getElementById('invite-friends-modal');
    if (modal) {
        modal.remove();
    }
}

// Envia convites de campanha para amigos selecionados
function sendCampaignInvites(campaignId) {
    const campaign = campaigns.find(c => c.id === campaignId);
    if (!campaign) return;

    const checkboxes = document.querySelectorAll('.friend-invite-checkbox:checked');
    
    if (checkboxes.length === 0) {
        alert('Selecione pelo menos um amigo para convidar');
        return;
    }

    const selectedFriends = Array.from(checkboxes).map(cb => cb.value);

    selectedFriends.forEach(friendUsername => {
        const invite = {
            id: Date.now() + Math.random(),
            from: currentUser,
            to: friendUsername,
            campaignId: campaign.id,
            campaignName: campaign.name,
            status: 'pending',
            timestamp: new Date().toISOString()
        };
        campaignInvites.push(invite);
    });

    localStorage.setItem('campaignInvites', JSON.stringify(campaignInvites));
    
    alert(`${selectedFriends.length} convite(s) enviado(s) com sucesso!`);
    closeInviteFriendsModal();
    updateNotificationBadge();
}

function deleteCampaign(id) {
    if (confirm('Tem certeza que deseja deletar esta campanha?')) {
        campaigns = campaigns.filter(c => c.id !== id);
        localStorage.setItem('campaigns', JSON.stringify(campaigns));
        renderCampaigns();
    }
}

// ===== FUNÇÕES DE GERENCIAMENTO DE CAMPANHA =====

// Gera código de convite único
function generateInviteCode() {
    return 'INV-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Abre modal de gerenciamento da campanha
function manageCampaign(id) {
    const campaign = campaigns.find(c => c.id === id);
    if (!campaign) return;
    
    const modal = document.getElementById('campaign-modal');
    const modalContent = document.getElementById('campaign-modal-content');
    
    const members = campaign.members || [campaign.owner];
    const characters = campaign.characters || [];
    const inviteLink = `${window.location.origin}${window.location.pathname}?invite=${campaign.inviteCode}`;
    
    modalContent.innerHTML = `
        <h2>${campaign.name}</h2>
        <button class="modal-close" onclick="closeCampaignModal()">×</button>
        
        <div class="modal-section">
            <h3>🔗 Link de Convite</h3>
            <div class="invite-link-container">
                <input type="text" id="invite-link-input" value="${inviteLink}" readonly class="input-field">
                <button class="btn-primary" onclick="copyInviteLink()">Copiar Link</button>
            </div>
            <p class="invite-info">Compartilhe este link com seus jogadores</p>
        </div>
        
        <div class="modal-section">
            <h3>👥 Membros (${members.length})</h3>
            <div class="members-grid">
                ${members.map(m => `
                    <div class="member-item">
                        <span>${m}</span>
                        ${m === campaign.owner ? 
                            '<span class="owner-badge">Mestre</span>' : 
                            (campaign.owner === currentUser ? 
                                `<div style="display: flex; gap: 5px; align-items: center;">
                                    <button class="member-options-btn" onclick="toggleMemberOptions(event, '${m}', ${id})">⋮</button>
                                    <button class="btn-small delete" onclick="removeMember(${id}, '${m}')">Remover</button>
                                </div>` : 
                                ''
                            )
                        }
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="modal-section">
            <h3>🎭 Personagens na Campanha (${characters.length})</h3>
            ${members.includes(currentUser) ? `
                <div class="add-character-section">
                    <select id="character-select" class="input-field">
                        <option value="">Selecione um personagem</option>
                        ${characters.map(ch => {
                            const alreadyAdded = characters.some(campChar => campChar.id === ch.id && campChar.player === currentUser);
                            return alreadyAdded ? '' : `<option value="${ch.id}">${ch.name}</option>`;
                        }).join('')}
                    </select>
                    <button class="btn-primary" onclick="addCharacterToCampaign(${id})">Adicionar Personagem</button>
                </div>
            ` : ''}
            <div class="characters-grid">
                ${characters.length > 0 ? characters.map(ch => `
                    <div class="character-item">
                        <div>
                            <strong>${ch.name}</strong>
                            <span class="character-player">Jogador: ${ch.player}</span>
                        </div>
                        ${ch.player === currentUser || campaign.owner === currentUser ? `<button class="btn-small delete" onclick="removeCharacterFromCampaign(${id}, ${ch.id})">Remover</button>` : ''}
                    </div>
                `).join('') : '<p class="empty-state">Nenhum personagem adicionado</p>'}
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Fecha modal de campanha
function closeCampaignModal() {
    const modal = document.getElementById('campaign-modal');
    modal.style.display = 'none';
}

// Copia link de convite
function copyInviteLink() {
    const input = document.getElementById('invite-link-input');
    input.select();
    document.execCommand('copy');
    alert('Link copiado para a área de transferência!');
}

// Remove membro da campanha
function removeMember(campaignId, memberName) {
    if (confirm(`Remover ${memberName} da campanha?`)) {
        const campaign = campaigns.find(c => c.id === campaignId);
        if (campaign) {
            campaign.members = campaign.members.filter(m => m !== memberName);
            campaign.characters = campaign.characters.filter(ch => ch.player !== memberName);
            localStorage.setItem('campaigns', JSON.stringify(campaigns));
            manageCampaign(campaignId);
            renderCampaigns();
        }
    }
}

// Adiciona personagem à campanha
function addCharacterToCampaign(campaignId) {
    const select = document.getElementById('character-select');
    const characterId = parseInt(select.value);
    
    if (!characterId) {
        alert('Selecione um personagem');
        return;
    }
    
    const character = characters.find(c => c.id === characterId);
    const campaign = campaigns.find(c => c.id === campaignId);
    
    if (!character || !campaign) return;
    
    // Verifica se o personagem já está na campanha
    if (campaign.characters.some(ch => ch.id === characterId)) {
        alert('Este personagem já está na campanha!');
        return;
    }
    
    campaign.characters.push({
        id: character.id,
        name: character.name,
        class: character.class,
        race: character.race,
        player: currentUser
    });
    
    localStorage.setItem('campaigns', JSON.stringify(campaigns));
    manageCampaign(campaignId);
    renderCampaigns();
}

// Remove personagem da campanha
function removeCharacterFromCampaign(campaignId, characterId) {
    if (confirm('Remover este personagem da campanha?')) {
        const campaign = campaigns.find(c => c.id === campaignId);
        if (campaign) {
            campaign.characters = campaign.characters.filter(ch => ch.id !== characterId);
            localStorage.setItem('campaigns', JSON.stringify(campaigns));
            manageCampaign(campaignId);
            renderCampaigns();
        }
    }
}

// Verifica se há convite na URL ao carregar
function checkInviteCode() {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteCode = urlParams.get('invite');
    
    if (inviteCode && currentUser) {
        const campaign = campaigns.find(c => c.inviteCode === inviteCode);
        
        if (campaign) {
            if (campaign.members.includes(currentUser)) {
                alert(`Você já é membro da campanha "${campaign.name}"!`);
            } else {
                if (confirm(`Deseja entrar na campanha "${campaign.name}"?`)) {
                    campaign.members.push(currentUser);
                    localStorage.setItem('campaigns', JSON.stringify(campaigns));
                    alert('Você entrou na campanha com sucesso!');
                    renderCampaigns();
                }
            }
            // Remove o parâmetro da URL
            window.history.replaceState({}, document.title, window.location.pathname);
        } else {
            alert('Código de convite inválido ou expirado.');
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }
}

// ===== SISTEMA DE PERSONAGENS =====
let characters = JSON.parse(localStorage.getItem('characters')) || [];

function showCreateCharacter() {
    document.getElementById('create-character-form').style.display = 'block';
}

function hideCreateCharacter() {
    document.getElementById('create-character-form').style.display = 'none';
}

function createCharacter() {
    const name = document.getElementById('character-name').value;
    const origin = document.getElementById('character-origin').value;
    const charClass = document.getElementById('character-class').value;
    const race = document.getElementById('character-race').value;
    
    if (!name) {
        alert('Digite um nome para o personagem');
        return;
    }
    
    const character = {
        id: Date.now(),
        name: name,
        origin: origin,
        class: charClass,
        race: race,
        photo: tempCharacterPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
        owner: currentUser,
        created: new Date().toLocaleDateString('pt-BR')
    };
    
    characters.push(character);
    localStorage.setItem('characters', JSON.stringify(characters));
    
    // Limpa os campos
    document.getElementById('character-name').value = '';
    document.getElementById('character-origin').value = '';
    document.getElementById('character-class').value = '';
    document.getElementById('character-race').value = '';
    document.getElementById('character-photo').value = '';
    
    // Limpa preview e foto temporária
    const preview = document.getElementById('photo-preview-create');
    if (preview) preview.style.display = 'none';
    tempCharacterPhoto = null;
    
    hideCreateCharacter();
    renderCharacters();
}

function renderCharacters() {
    const list = document.getElementById('characters-list');
    
    if (characters.length === 0) {
        list.innerHTML = '<p class="empty-state">Nenhum personagem criado. Clique em "+ Criar Personagem"</p>';
        return;
    }
    
    list.innerHTML = characters.map(c => `
        <div class="item-card">
            <h3>${c.name}</h3>
            <p><strong>Origem:</strong> ${c.origin}</p>
            <p><strong>Classe:</strong> ${c.class}</p>
            <p><strong>Raça:</strong> ${c.race}</p>
            <p><strong>Criador:</strong> ${c.owner}</p>
            <div class="item-card-buttons">
                <button class="btn-small" onclick="viewCharacterSheet(${c.id})">Ver Ficha</button>
                <button class="btn-small" onclick="editCharacter(${c.id})">Editar</button>
                <button class="btn-small delete" onclick="deleteCharacter(${c.id})">Deletar</button>
            </div>
        </div>
    `).join('');
}

function viewCharacterSheet(id) {
    const character = characters.find(c => c.id === id);
    if (character) {
        // Salva o personagem atual selecionado
        localStorage.setItem('currentCharacter', JSON.stringify(character));
        
        // Preenche os campos da ficha
        document.getElementById('character-name-input').value = character.name;
        document.getElementById('character-origin-input').value = character.origin || '';
        document.getElementById('character-class-input').value = character.class || '';
        document.getElementById('character-race-input').value = character.race || '';
        
        // Carrega a foto do personagem
        const photoDisplay = document.getElementById('character-photo-display');
        const photoUrl = character.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${character.name}`;
        
        if (photoDisplay) photoDisplay.src = photoUrl;
        
        // Volta para a aba de ficha
        switchTab('ficha');
    }
}

function editCharacter(id) {
    const character = characters.find(c => c.id === id);
    if (character) {
        document.getElementById('character-name').value = character.name;
        document.getElementById('character-origin').value = character.origin || '';
        document.getElementById('character-class').value = character.class;
        document.getElementById('character-race').value = character.race;
        document.getElementById('create-character-form').dataset.editId = id;
        showCreateCharacter();
    }
}

function deleteCharacter(id) {
    if (confirm('Tem certeza que deseja deletar este personagem?')) {
        characters = characters.filter(c => c.id !== id);
        localStorage.setItem('characters', JSON.stringify(characters));
        renderCharacters();
    }
}

// Preview da foto durante a criação do personagem
function previewCharacterPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Verifica se é uma imagem
    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem');
        return;
    }
    
    // Verifica o tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        tempCharacterPhoto = e.target.result;
        const preview = document.getElementById('photo-preview-create');
        const previewImg = document.getElementById('preview-create-img');
        
        if (preview && previewImg) {
            previewImg.src = tempCharacterPhoto;
            preview.style.display = 'block';
        }
    };
    reader.readAsDataURL(file);
}

// Atualiza a foto do personagem
function updateCharacterPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Verifica se é uma imagem
    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem');
        return;
    }
    
    // Verifica o tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const photoUrl = e.target.result;
        const photoDisplay = document.getElementById('character-photo-display');
        
        // Atualiza a imagem exibida
        if (photoDisplay) {
            photoDisplay.src = photoUrl;
        }
        
        // Busca o personagem atual
        const currentCharacterData = localStorage.getItem('currentCharacter');
        if (currentCharacterData) {
            const currentCharacter = JSON.parse(currentCharacterData);
            
            // Atualiza o personagem na lista
            const character = characters.find(c => c.id === currentCharacter.id);
            if (character) {
                character.photo = photoUrl;
                
                // Atualiza no localStorage
                localStorage.setItem('characters', JSON.stringify(characters));
                localStorage.setItem('currentCharacter', JSON.stringify(character));
                
                alert('✅ Foto atualizada com sucesso!');
            }
        }
    };
    reader.readAsDataURL(file);
}

// ===== CONTROLE DO MODAL DE ATAQUES =====
function toggleAttacksModal() {
    const modal = document.getElementById('attacks-modal');
    if (modal) {
        if (modal.style.display === 'none' || modal.style.display === '') {
            modal.style.display = 'flex';
        } else {
            modal.style.display = 'none';
        }
    }
}

function closeAttacksModalOnOverlay(event) {
    // Fecha o modal apenas se clicar no overlay (fundo), não no conteúdo
    if (event.target.id === 'attacks-modal') {
        toggleAttacksModal();
    }
}

// ===== CENTRAL DE ANOTAÇÕES =====
const notesData = {
    habilidades: '',
    historia: '',
    sessoes: '',
    itens: '',
    npcs: '',
    missoes: '',
    outros: ''
};

// Carrega anotações do localStorage
function loadNotes() {
    const saved = localStorage.getItem('characterNotes');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            Object.assign(notesData, data);
            
            // Preenche os textareas
            Object.keys(notesData).forEach(key => {
                const textarea = document.getElementById(`notes-text-${key}`);
                if (textarea) {
                    textarea.value = notesData[key] || '';
                }
            });
        } catch (e) {
            console.error('Erro ao carregar anotações:', e);
        }
    }
}

// Salva anotações no localStorage
function saveNotes(section) {
    const textarea = document.getElementById(`notes-text-${section}`);
    if (textarea) {
        notesData[section] = textarea.value;
        localStorage.setItem('characterNotes', JSON.stringify(notesData));
        
        // Feedback visual de salvamento
        showAutoSaveIndicator();
    }
}

// Mostra indicador de salvamento automático
function showAutoSaveIndicator() {
    const indicator = document.getElementById('auto-save-indicator');
    if (indicator) {
        indicator.style.opacity = '1';
        indicator.textContent = '✓ Salvo automaticamente';
        
        setTimeout(() => {
            indicator.style.opacity = '0.6';
        }, 1000);
    }
}

// Abre o modal de anotações
function openNotesCenter() {
    const modal = document.getElementById('notes-modal');
    if (modal) {
        modal.style.display = 'flex';
        loadNotes();
    }
}

// Fecha o modal de anotações
function closeNotesCenter() {
    const modal = document.getElementById('notes-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Fecha ao clicar no overlay
function closeNotesModalOnOverlay(event) {
    if (event.target.id === 'notes-modal') {
        closeNotesCenter();
    }
}

// Alterna entre as abas de anotações
function switchNotesTab(tabName) {
    // Remove active de todas as abas
    document.querySelectorAll('.notes-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Esconde todas as seções
    document.querySelectorAll('.notes-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Ativa a aba clicada
    const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
    }
    
    // Mostra a seção correspondente
    const activeSection = document.getElementById(`notes-${tabName}`);
    if (activeSection) {
        activeSection.style.display = 'block';
    }
}

// ===== FUNÇÕES DE CONFIGURAÇÕES =====

// Salva configurações genéricas
function saveConfig(key, value) {
    const configs = JSON.parse(localStorage.getItem('appConfigs') || '{}');
    configs[key] = value;
    localStorage.setItem('appConfigs', JSON.stringify(configs));
    console.log(`Configuração ${key} salva:`, value);
}

// Carrega configurações genéricas
function loadConfig(key, defaultValue = true) {
    const configs = JSON.parse(localStorage.getItem('appConfigs') || '{}');
    return configs.hasOwnProperty(key) ? configs[key] : defaultValue;
}

// Muda idioma do sistema
function changeLanguage(lang) {
    localStorage.setItem('language', lang);
    alert('Idioma alterado para: ' + lang + '\nReinicie a página para aplicar.');
}

// Salva fuso horário
function saveTimezone(timezone) {
    localStorage.setItem('timezone', timezone);
    console.log('Fuso horário salvo:', timezone);
}

// Salva limite de mensagens no chat
function saveChatLimit(limit) {
    limit = Math.max(1, Math.min(100, parseInt(limit) || 50));
    localStorage.setItem('chatLimit', limit);
    console.log('Limite de chat salvo:', limit);
}

// Exporta todos os dados
function exportAllData() {
    const data = {
        campaigns: JSON.parse(localStorage.getItem('campaigns') || '[]'),
        characters: JSON.parse(localStorage.getItem('characters') || '[]'),
        savedAttacks: JSON.parse(localStorage.getItem('savedAttacks') || '[]'),
        currentUser: JSON.parse(localStorage.getItem('currentUser') || 'null'),
        userProfile: JSON.parse(localStorage.getItem('userProfile') || '{}'),
        appConfigs: JSON.parse(localStorage.getItem('appConfigs') || '{}'),
        theme: localStorage.getItem('theme') || 'dark',
        colorScheme: localStorage.getItem('colorScheme') || 'blue',
        exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `glitch-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    localStorage.setItem('lastExport', new Date().toLocaleString('pt-BR'));
    updateConfigInfo();
    
    alert('Dados exportados com sucesso!');
}

// Importa dados de arquivo
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (confirm('Deseja importar estes dados? Isso irá sobrescrever seus dados atuais.')) {
                if (data.campaigns) localStorage.setItem('campaigns', JSON.stringify(data.campaigns));
                if (data.characters) localStorage.setItem('characters', JSON.stringify(data.characters));
                if (data.savedAttacks) localStorage.setItem('savedAttacks', JSON.stringify(data.savedAttacks));
                if (data.currentUser) localStorage.setItem('currentUser', JSON.stringify(data.currentUser));
                if (data.userProfile) localStorage.setItem('userProfile', JSON.stringify(data.userProfile));
                if (data.appConfigs) localStorage.setItem('appConfigs', JSON.stringify(data.appConfigs));
                if (data.theme) localStorage.setItem('theme', data.theme);
                if (data.colorScheme) localStorage.setItem('colorScheme', data.colorScheme);
                
                alert('Dados importados com sucesso! A página será recarregada.');
                location.reload();
            }
        } catch (err) {
            alert('Erro ao importar dados: ' + err.message);
        }
    };
    reader.readAsText(file);
    
    // Limpa o input
    event.target.value = '';
}

// Reseta todas as configurações
function resetAllSettings() {
    if (confirm('Deseja restaurar todas as configurações para o padrão? Seus dados (campanhas e personagens) não serão afetados.')) {
        localStorage.removeItem('appConfigs');
        localStorage.removeItem('theme');
        localStorage.removeItem('colorScheme');
        localStorage.removeItem('language');
        localStorage.removeItem('timezone');
        localStorage.removeItem('chatLimit');
        
        alert('Configurações restauradas! A página será recarregada.');
        location.reload();
    }
}

// Limpa histórico de chat
function clearChatHistory() {
    if (confirm('Deseja limpar todo o histórico de rolagens do chat?')) {
        const chatDisplay = document.getElementById('dice-chat-display');
        if (chatDisplay) {
            chatDisplay.innerHTML = '<p style="color: var(--text-color); opacity: 0.5; text-align: center;">Histórico limpo</p>';
        }
        alert('Histórico de chat limpo!');
    }
}

// Carrega informações da aba de configurações
function loadConfigInfo() {
    // Atualiza totais
    const campaigns = JSON.parse(localStorage.getItem('campaigns') || '[]');
    const characters = JSON.parse(localStorage.getItem('characters') || '[]');
    
    const totalCampaigns = document.getElementById('total-campaigns');
    const totalCharacters = document.getElementById('total-characters');
    
    if (totalCampaigns) totalCampaigns.textContent = campaigns.length;
    if (totalCharacters) totalCharacters.textContent = characters.length;
    
    // Última exportação
    const lastExport = localStorage.getItem('lastExport') || 'Nunca';
    const lastExportEl = document.getElementById('last-export');
    if (lastExportEl) lastExportEl.textContent = lastExport;
    
    // Info do navegador
    const browserInfo = document.getElementById('browser-info');
    if (browserInfo) {
        browserInfo.textContent = navigator.userAgent.includes('Chrome') ? 'Chrome' :
                                   navigator.userAgent.includes('Firefox') ? 'Firefox' :
                                   navigator.userAgent.includes('Safari') ? 'Safari' :
                                   navigator.userAgent.includes('Edge') ? 'Edge' : 'Outro';
    }
    
    // Armazenamento usado
    updateStorageInfo();
    
    // Carrega valores salvos nos inputs
    loadConfigValues();
}

// Atualiza informações de armazenamento
function updateStorageInfo() {
    const storageUsed = document.getElementById('storage-used');
    if (storageUsed) {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        const kb = (total / 1024).toFixed(2);
        storageUsed.textContent = kb + ' KB';
    }
}

// Carrega valores salvos nas configurações
function loadConfigValues() {
    // Idioma
    const language = localStorage.getItem('language') || 'pt-br';
    const langSelect = document.getElementById('config-language');
    if (langSelect) langSelect.value = language;
    
    // Fuso horário
    const timezone = localStorage.getItem('timezone') || 'America/Sao_Paulo';
    const timezoneSelect = document.getElementById('config-timezone');
    if (timezoneSelect) timezoneSelect.value = timezone;
    
    // Limite de chat
    const chatLimit = localStorage.getItem('chatLimit') || '50';
    const chatLimitInput = document.getElementById('config-chat-limit');
    if (chatLimitInput) chatLimitInput.value = chatLimit;
    
    // Checkboxes
    const configs = JSON.parse(localStorage.getItem('appConfigs') || '{}');
    
    const showFormula = document.getElementById('config-show-formula');
    if (showFormula) showFormula.checked = configs.showFormula !== false;
    
    const autoCrit = document.getElementById('config-auto-crit');
    if (autoCrit) autoCrit.checked = configs.autoCrit !== false;
    
    const showHistory = document.getElementById('config-show-history');
    if (showHistory) showHistory.checked = configs.showHistory !== false;
    
    const autoSave = document.getElementById('config-auto-save');
    if (autoSave) autoSave.checked = configs.autoSave !== false;
    
    const suggestNames = document.getElementById('config-suggest-names');
    if (suggestNames) suggestNames.checked = configs.suggestNames !== false;
    
    const devMode = document.getElementById('config-dev-mode');
    if (devMode) devMode.checked = configs.devMode === true;
}

// Atualiza info de configurações (chamada após exportação)
function updateConfigInfo() {
    const lastExport = localStorage.getItem('lastExport') || 'Nunca';
    const lastExportEl = document.getElementById('last-export');
    if (lastExportEl) lastExportEl.textContent = lastExport;
}

// ===== SISTEMA DE AMIGOS =====

// Carrega lista de amigos
function loadFriends() {
    const friendsList = document.getElementById('friends-list');
    if (!friendsList) return;

    if (friends.length === 0) {
        friendsList.innerHTML = '<p class="empty-state">Nenhum amigo adicionado ainda</p>';
        return;
    }

    friendsList.innerHTML = friends.map(friend => `
        <div class="friend-card">
            <div class="friend-avatar">
                <img src="${friend.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + friend.username}" alt="${friend.username}">
            </div>
            <div class="friend-info">
                <h3>${friend.username}</h3>
                <p class="friend-status">${friend.online ? '🟢 Online' : '⚫ Offline'}</p>
            </div>
            <div class="friend-actions">
                <button class="btn-primary btn-small" onclick="viewFriendProfile('${friend.username}')">Ver Perfil</button>
                <button class="btn-danger btn-small" onclick="removeFriend('${friend.username}')">Remover</button>
            </div>
        </div>
    `).join('');
}

// Envia solicitação de amizade
function sendFriendRequest() {
    const input = document.getElementById('add-friend-input');
    const friendUsername = input.value.trim();

    if (!friendUsername) {
        alert('Digite o nome do usuário');
        return;
    }

    if (friendUsername === currentUser) {
        alert('Você não pode adicionar a si mesmo!');
        return;
    }

    // Verifica se já é amigo
    if (friends.some(f => f.username === friendUsername)) {
        alert('Este usuário já é seu amigo!');
        return;
    }

    // Verifica se já enviou solicitação
    const existingRequest = friendRequests.find(
        req => req.from === currentUser && req.to === friendUsername && req.status === 'pending'
    );

    if (existingRequest) {
        alert('Você já enviou uma solicitação para este usuário!');
        return;
    }

    // Cria notificação de solicitação (simulada - em produção seria enviada ao outro usuário)
    const request = {
        id: Date.now(),
        from: currentUser,
        to: friendUsername,
        status: 'pending',
        timestamp: new Date().toISOString()
    };

    friendRequests.push(request);
    localStorage.setItem('friendRequests', JSON.stringify(friendRequests));

    // Se estiver adicionando um usuário de teste, aceita automaticamente
    if (friendUsername.startsWith('Usuario')) {
        setTimeout(() => acceptFriendRequest(request.id), 1000);
    }

    alert(`Solicitação de amizade enviada para ${friendUsername}!`);
    input.value = '';
}

// Remove amigo
function removeFriend(username) {
    if (!confirm(`Deseja remover ${username} da sua lista de amigos?`)) return;

    friends = friends.filter(f => f.username !== username);
    localStorage.setItem('friends', JSON.stringify(friends));
    loadFriends();
}

// Visualiza perfil de um amigo
function viewFriendProfile(username) {
    const friend = friends.find(f => f.username === username);
    if (!friend) return;

    // Gera dados do perfil (em produção viria do servidor)
    const profileData = {
        username: friend.username,
        avatar: friend.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.username}`,
        online: friend.online,
        bio: friend.bio || 'Um jogador de RPG apaixonado por aventuras épicas!',
        joinDate: friend.addedAt ? new Date(friend.addedAt).toLocaleDateString('pt-BR') : '15/11/2025',
        stats: {
            campaigns: Math.floor(Math.random() * 10) + 1,
            characters: Math.floor(Math.random() * 15) + 1,
            diceRolls: Math.floor(Math.random() * 500) + 100,
            playTime: Math.floor(Math.random() * 100) + 20
        },
        recentCharacters: [
            { name: 'Kael Shadowstrike', class: 'Ladino', level: 8 },
            { name: 'Aria Moonwhisper', class: 'Mago', level: 5 },
            { name: 'Thorne Ironheart', class: 'Guerreiro', level: 12 }
        ].slice(0, Math.floor(Math.random() * 3) + 1)
    };

    // Cria o modal
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'friend-profile-modal';
    
    modal.innerHTML = `
        <div class="modal-content-large friend-profile-modal">
            <button class="modal-close" onclick="closeFriendProfile()">&times;</button>
            
            <div class="profile-header">
                <div class="profile-avatar-large">
                    <img src="${profileData.avatar}" alt="${profileData.username}">
                    <span class="profile-status ${profileData.online ? 'online' : 'offline'}">
                        ${profileData.online ? '🟢' : '⚫'}
                    </span>
                </div>
                <div class="profile-info">
                    <h2>${profileData.username}</h2>
                    <p class="profile-status-text">${profileData.online ? 'Online agora' : 'Última vez online: Há 2 horas'}</p>
                    <p class="profile-join-date">📅 Membro desde ${profileData.joinDate}</p>
                </div>
            </div>

            <div class="profile-bio">
                <h3>📜 Bio</h3>
                <p>${profileData.bio}</p>
            </div>

            <div class="profile-stats">
                <h3>📊 Estatísticas</h3>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">🎲</div>
                        <div class="stat-value">${profileData.stats.campaigns}</div>
                        <div class="stat-label">Campanhas</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🎭</div>
                        <div class="stat-value">${profileData.stats.characters}</div>
                        <div class="stat-label">Personagens</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🎲</div>
                        <div class="stat-value">${profileData.stats.diceRolls}</div>
                        <div class="stat-label">Rolagens</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⏱️</div>
                        <div class="stat-value">${profileData.stats.playTime}h</div>
                        <div class="stat-label">Tempo de Jogo</div>
                    </div>
                </div>
            </div>

            <div class="profile-characters">
                <h3>🎭 Personagens Recentes</h3>
                <div class="characters-grid">
                    ${profileData.recentCharacters.map(char => `
                        <div class="character-preview-card">
                            <div class="char-preview-icon">🎭</div>
                            <div class="char-preview-info">
                                <h4>${char.name}</h4>
                                <p>${char.class} - Nível ${char.level}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="profile-actions">
                <button class="btn-primary" onclick="sendMessageToFriend('${profileData.username}')">Enviar Mensagem</button>
                <button class="btn-secondary" onclick="closeFriendProfile()">Fechar</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    
    // Fecha modal ao clicar fora
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeFriendProfile();
        }
    });
}

// Fecha modal de perfil de amigo
function closeFriendProfile() {
    const modal = document.getElementById('friend-profile-modal');
    if (modal) {
        modal.remove();
    }
}

// Envia mensagem para amigo (placeholder)
function sendMessageToFriend(username) {
    alert(`Funcionalidade de mensagens em desenvolvimento! Você quer enviar uma mensagem para ${username}.`);
    closeFriendProfile();
}

// Aceita solicitação de amizade
function acceptFriendRequest(requestId) {
    const request = friendRequests.find(req => req.id === requestId);
    if (!request) return;

    const newFriend = {
        username: request.from,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.from}`,
        online: Math.random() > 0.5,
        addedAt: new Date().toISOString()
    };

    friends.push(newFriend);
    localStorage.setItem('friends', JSON.stringify(friends));

    request.status = 'accepted';
    localStorage.setItem('friendRequests', JSON.stringify(friendRequests));

    loadNotifications();
    updateNotificationBadge();
}

// Rejeita solicitação de amizade
function rejectFriendRequest(requestId) {
    const request = friendRequests.find(req => req.id === requestId);
    if (!request) return;

    request.status = 'rejected';
    localStorage.setItem('friendRequests', JSON.stringify(friendRequests));

    loadNotifications();
    updateNotificationBadge();
}

// ===== SISTEMA DE NOTIFICAÇÕES =====

// Alterna entre abas de notificações
function switchNotifTab(tabName) {
    const tabs = document.querySelectorAll('.notif-tab');
    const sections = document.querySelectorAll('.notif-section');

    tabs.forEach(tab => tab.classList.remove('active'));
    sections.forEach(section => section.style.display = 'none');

    event.target.classList.add('active');
    document.getElementById(`notif-${tabName}`).style.display = 'block';
}

// Carrega notificações
function loadNotifications() {
    loadFriendRequests();
    loadCampaignInvites();
    updateNotificationBadge();
}

// Carrega solicitações de amizade pendentes
function loadFriendRequests() {
    const container = document.getElementById('friend-requests-list');
    if (!container) return;

    const pending = friendRequests.filter(
        req => req.to === currentUser && req.status === 'pending'
    );

    if (pending.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhuma solicitação de amizade</p>';
        return;
    }

    container.innerHTML = pending.map(req => `
        <div class="notification-card">
            <div class="notif-avatar">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${req.from}" alt="${req.from}">
            </div>
            <div class="notif-content">
                <p><strong>${req.from}</strong> quer ser seu amigo</p>
                <span class="notif-time">${formatTimestamp(req.timestamp)}</span>
            </div>
            <div class="notif-actions">
                <button class="btn-primary btn-small" onclick="acceptFriendRequest(${req.id})">Aceitar</button>
                <button class="btn-danger btn-small" onclick="rejectFriendRequest(${req.id})">Recusar</button>
            </div>
        </div>
    `).join('');
}

// Carrega convites de campanha
function loadCampaignInvites() {
    const container = document.getElementById('campaign-invites-list');
    if (!container) return;

    const pending = campaignInvites.filter(
        inv => inv.to === currentUser && inv.status === 'pending'
    );

    if (pending.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum convite de campanha</p>';
        return;
    }

    container.innerHTML = pending.map(inv => `
        <div class="notification-card">
            <div class="notif-avatar">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${inv.from}" alt="${inv.from}">
            </div>
            <div class="notif-content">
                <p><strong>${inv.from}</strong> convidou você para a campanha <strong>${inv.campaignName}</strong></p>
                <span class="notif-time">${formatTimestamp(inv.timestamp)}</span>
            </div>
            <div class="notif-actions">
                <button class="btn-primary btn-small" onclick="acceptCampaignInvite(${inv.id})">Aceitar</button>
                <button class="btn-danger btn-small" onclick="rejectCampaignInvite(${inv.id})">Recusar</button>
            </div>
        </div>
    `).join('');
}

// Aceita convite de campanha
function acceptCampaignInvite(inviteId) {
    const invite = campaignInvites.find(inv => inv.id === inviteId);
    if (!invite) return;

    const campaign = campaigns.find(c => c.id === invite.campaignId);
    if (campaign) {
        // Adiciona aos membros (array principal)
        if (!campaign.members) campaign.members = [campaign.owner];
        if (!campaign.members.includes(currentUser)) {
            campaign.members.push(currentUser);
        }
        
        // Mantém compatibilidade com players
        if (!campaign.players) campaign.players = [];
        if (!campaign.players.find(p => p.username === currentUser)) {
            campaign.players.push({
                username: currentUser,
                joinedAt: new Date().toISOString()
            });
        }
        
        localStorage.setItem('campaigns', JSON.stringify(campaigns));
    }

    invite.status = 'accepted';
    localStorage.setItem('campaignInvites', JSON.stringify(campaignInvites));

    alert(`Você entrou na campanha ${invite.campaignName}!`);
    loadNotifications();
    updateNotificationBadge();
}

// Rejeita convite de campanha
function rejectCampaignInvite(inviteId) {
    const invite = campaignInvites.find(inv => inv.id === inviteId);
    if (!invite) return;

    invite.status = 'rejected';
    localStorage.setItem('campaignInvites', JSON.stringify(campaignInvites));

    loadNotifications();
    updateNotificationBadge();
}

// Atualiza badge de notificações
function updateNotificationBadge() {
    const badge = document.getElementById('notifications-badge');
    if (!badge) return;

    const pendingFriendRequests = friendRequests.filter(
        req => req.to === currentUser && req.status === 'pending'
    ).length;

    const pendingInvites = campaignInvites.filter(
        inv => inv.to === currentUser && inv.status === 'pending'
    ).length;

    const total = pendingFriendRequests + pendingInvites;

    if (total > 0) {
        badge.textContent = total > 99 ? '99+' : total;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
    
    // Atualiza badges mobile também
    updateMobileBadges();
}

// Formata timestamp
function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}m atrás`;
    if (hours < 24) return `${hours}h atrás`;
    if (days < 7) return `${days}d atrás`;
    return date.toLocaleDateString('pt-BR');
}

// Cria amigos e notificações de teste
function createTestFriends() {
    // Adiciona alguns usuários de teste como solicitações de amizade
    const testUsers = ['CyberMage', 'NeonWarrior', 'PixelPaladin'];
    
    testUsers.forEach((username, index) => {
        const request = {
            id: Date.now() + index,
            from: username,
            to: currentUser,
            status: 'pending',
            timestamp: new Date(Date.now() - (index * 3600000)).toISOString() // Escalonado nas últimas horas
        };
        friendRequests.push(request);
    });
    
    localStorage.setItem('friendRequests', JSON.stringify(friendRequests));
    updateNotificationBadge();
}

// Simula aceitação automática de convites pelos usuários de teste
function autoAcceptTestUserInvites(campaignId) {
    const testUsers = ['CyberMage', 'NeonWarrior', 'PixelPaladin'];
    const campaign = campaigns.find(c => c.id === campaignId);
    
    if (!campaign) return;
    
    // Encontra convites pendentes para usuários de teste
    const testInvites = campaignInvites.filter(
        inv => inv.campaignId === campaignId && 
        testUsers.includes(inv.to) && 
        inv.status === 'pending'
    );
    
    if (testInvites.length === 0) {
        return;
    }
    
    // Aceita cada convite automaticamente
    testInvites.forEach(invite => {
        // Adiciona aos membros
        if (!campaign.members) campaign.members = [campaign.owner];
        if (!campaign.members.includes(invite.to)) {
            campaign.members.push(invite.to);
        }
        
        // Mantém compatibilidade com players
        if (!campaign.players) campaign.players = [];
        if (!campaign.players.find(p => p.username === invite.to)) {
            campaign.players.push({
                username: invite.to,
                joinedAt: new Date().toISOString()
            });
        }
        
        // Marca convite como aceito
        invite.status = 'accepted';
    });
    
    // Salva alterações
    localStorage.setItem('campaigns', JSON.stringify(campaigns));
    localStorage.setItem('campaignInvites', JSON.stringify(campaignInvites));
    
    // Mostra notificação
    const acceptedCount = testInvites.length;
    const userNames = testInvites.map(inv => inv.to).join(', ');
    alert(`✅ ${acceptedCount} usuário(s) de teste aceitaram o convite automaticamente!\n\n${userNames}`);
    
    // Atualiza a visualização da campanha se estiver aberta
    if (document.getElementById('manage-campaign-modal')) {
        manageCampaign(campaignId);
    }
}

// ===== SISTEMA DE MENSAGENS =====

// Carrega lista de conversas
function loadConversations() {
    const conversationsList = document.getElementById('conversations-list');
    if (!conversationsList) return;

    if (conversations.length === 0) {
        conversationsList.innerHTML = '<p class="empty-state">Nenhuma conversa ainda</p>';
        return;
    }

    // Ordena conversas por última mensagem
    const sortedConversations = [...conversations].sort((a, b) => {
        const lastA = a.messages[a.messages.length - 1]?.timestamp || 0;
        const lastB = b.messages[b.messages.length - 1]?.timestamp || 0;
        return new Date(lastB) - new Date(lastA);
    });

    conversationsList.innerHTML = sortedConversations.map(conv => {
        const otherUser = conv.participants.find(p => p !== currentUser);
        const lastMessage = conv.messages[conv.messages.length - 1];
        const unreadCount = conv.messages.filter(m => m.from !== currentUser && !m.read).length;
        const friend = friends.find(f => f.username === otherUser);
        
        return `
            <div class="conversation-item ${currentChatUser === otherUser ? 'active' : ''}" onclick="openChat('${otherUser}')">
                <img src="${friend?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + otherUser}" alt="${otherUser}" class="conversation-avatar">
                <div class="conversation-info">
                    <div class="conversation-header-row">
                        <h4>${otherUser}</h4>
                        <span class="conversation-time">${formatMessageTime(lastMessage.timestamp)}</span>
                    </div>
                    <div class="conversation-preview">
                        <p>${lastMessage.from === currentUser ? 'Você: ' : ''}${lastMessage.text.substring(0, 40)}${lastMessage.text.length > 40 ? '...' : ''}</p>
                        ${unreadCount > 0 ? `<span class="unread-badge">${unreadCount}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    updateMessagesBadge();
}

// Abre modal para nova mensagem
function openNewMessageModal() {
    if (friends.length === 0) {
        alert('Você não tem amigos para conversar. Adicione amigos primeiro!');
        return;
    }

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'new-message-modal';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Nova Conversa</h3>
                <button class="modal-close" onclick="closeNewMessageModal()">&times;</button>
            </div>
            <div class="modal-body">
                <p class="modal-description">Selecione um amigo para iniciar uma conversa:</p>
                <div class="friends-select-list">
                    ${friends.map(friend => `
                        <div class="friend-select-item" onclick="startNewConversation('${friend.username}')">
                            <img src="${friend.avatar}" alt="${friend.username}" class="friend-select-avatar">
                            <span>${friend.username}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeNewMessageModal();
        }
    });
}

function closeNewMessageModal() {
    const modal = document.getElementById('new-message-modal');
    if (modal) modal.remove();
}

// Inicia nova conversa
function startNewConversation(username) {
    closeNewMessageModal();
    openChat(username);
}

// Abre chat com um usuário
function openChat(username) {
    currentChatUser = username;
    
    // Encontra ou cria conversa
    let conversation = conversations.find(c => c.participants.includes(username) && c.participants.includes(currentUser));
    
    if (!conversation) {
        conversation = {
            id: Date.now(),
            participants: [currentUser, username],
            messages: [],
            createdAt: new Date().toISOString()
        };
        conversations.push(conversation);
        localStorage.setItem('conversations', JSON.stringify(conversations));
    }

    // Marca mensagens como lidas
    conversation.messages.forEach(m => {
        if (m.from === username) m.read = true;
    });
    localStorage.setItem('conversations', JSON.stringify(conversations));

    // Atualiza UI
    const friend = friends.find(f => f.username === username);
    
    document.getElementById('chat-empty-state').style.display = 'none';
    document.getElementById('chat-active').style.display = 'flex';
    
    document.getElementById('chat-header-avatar').src = friend?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
    document.getElementById('chat-header-name').textContent = username;
    document.getElementById('chat-header-status').textContent = friend?.online ? '🟢 Online' : '⚫ Offline';
    
    renderMessages();
    loadConversations();
    updateMessagesBadge();
}

// Renderiza mensagens do chat
function renderMessages() {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer || !currentChatUser) return;

    const conversation = conversations.find(c => 
        c.participants.includes(currentChatUser) && c.participants.includes(currentUser)
    );

    if (!conversation || conversation.messages.length === 0) {
        messagesContainer.innerHTML = '<p class="no-messages">Nenhuma mensagem ainda. Comece a conversar!</p>';
        return;
    }

    messagesContainer.innerHTML = conversation.messages.map(msg => `
        <div class="message ${msg.from === currentUser ? 'message-sent' : 'message-received'}">
            <div class="message-content">
                <p>${msg.text}</p>
                <span class="message-time">${formatMessageTime(msg.timestamp)}</span>
            </div>
        </div>
    `).join('');

    // Scroll para o final
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Envia mensagem
function sendMessage() {
    const input = document.getElementById('chat-message-input');
    const text = input.value.trim();

    if (!text || !currentChatUser) return;

    const conversation = conversations.find(c => 
        c.participants.includes(currentChatUser) && c.participants.includes(currentUser)
    );

    if (!conversation) return;

    const message = {
        id: Date.now(),
        from: currentUser,
        text: text,
        timestamp: new Date().toISOString(),
        read: false
    };

    conversation.messages.push(message);
    localStorage.setItem('conversations', JSON.stringify(conversations));

    input.value = '';
    renderMessages();
    loadConversations();
}

// Manipula tecla Enter no input
function handleMessageKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Fecha chat
function closeChat() {
    currentChatUser = null;
    document.getElementById('chat-empty-state').style.display = 'flex';
    document.getElementById('chat-active').style.display = 'none';
    loadConversations();
}

// Filtra conversas
function filterConversations() {
    const search = document.getElementById('search-conversations').value.toLowerCase();
    const items = document.querySelectorAll('.conversation-item');
    
    items.forEach(item => {
        const name = item.querySelector('h4').textContent.toLowerCase();
        item.style.display = name.includes(search) ? 'flex' : 'none';
    });
}

// Formata tempo da mensagem
function formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return date.toLocaleDateString('pt-BR', { weekday: 'short' });
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

// Atualiza badge de mensagens não lidas
function updateMessagesBadge() {
    const badge = document.getElementById('messages-badge');
    if (!badge) return;

    const unreadCount = conversations.reduce((total, conv) => {
        return total + conv.messages.filter(m => m.from !== currentUser && !m.read).length;
    }, 0);

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// Modifica a função sendMessageToFriend para abrir chat
function sendMessageToFriend(username) {
    closeFriendProfile();
    switchTab('mensagens');
    setTimeout(() => openChat(username), 100);
}

// ===== SISTEMA DE CONQUISTAS =====

// Definição das conquistas disponíveis
const ACHIEVEMENTS = {
    survivor: {
        id: 'survivor',
        icon: '🛡️',
        name: 'Último a Ficar de Pé',
        description: 'Sobrevivente de combate difícil'
    },
    mastermind: {
        id: 'mastermind',
        icon: '🧠',
        name: 'Mente Mestre',
        description: 'Plano genial que mudou o rumo da missão'
    },
    heart: {
        id: 'heart',
        icon: '❤️',
        name: 'Coração da Equipe',
        description: 'Quem mais ajudou o time'
    },
    glitch: {
        id: 'glitch',
        icon: '⚡',
        name: 'Glitch da Vez',
        description: 'Feito insano, arriscado ou memorável'
    },
    disturbed: {
        id: 'disturbed',
        icon: '🌀',
        name: 'Mente Distorcida',
        description: 'Mental mais abalado durante a sessão'
    },
    warrior: {
        id: 'warrior',
        icon: '⚔️',
        name: 'Máquina de Combate',
        description: 'Melhor desempenho em combate'
    }
};

// Carrega conquistas do usuário
function loadUserAchievements() {
    const achievementsDisplay = document.getElementById('achievements-display');
    if (!achievementsDisplay) return;

    const userAchievements = JSON.parse(localStorage.getItem('userAchievements') || '{}');
    
    // Se não tem conquistas
    if (Object.keys(userAchievements).length === 0) {
        achievementsDisplay.innerHTML = '<p class="empty-state">Nenhuma conquista ainda. Participe de campanhas para ganhar!</p>';
        return;
    }

    // Renderiza conquistas
    let html = '';
    for (const [achievementId, count] of Object.entries(userAchievements)) {
        const achievement = ACHIEVEMENTS[achievementId];
        if (achievement && count > 0) {
            html += `
                <div class="achievement-card">
                    ${count > 1 ? `<div class="achievement-count">${count}</div>` : ''}
                    <div class="achievement-icon">${achievement.icon}</div>
                    <h5>${achievement.name}</h5>
                    <p>${achievement.description}</p>
                </div>
            `;
        }
    }

    achievementsDisplay.innerHTML = html || '<p class="empty-state">Nenhuma conquista ainda.</p>';
}

// Variáveis para o modal de conquista
let currentAchievementPlayer = null;
let currentAchievementCampaign = null;

// Abre modal para dar conquista
function openAchievementModal(playerUsername, campaignId) {
    const campaigns = JSON.parse(localStorage.getItem('campaigns') || '[]');
    const campaign = campaigns.find(c => c.id === campaignId);
    
    if (!campaign) return;

    currentAchievementPlayer = playerUsername;
    currentAchievementCampaign = campaignId;

    document.getElementById('achievement-player-name').textContent = playerUsername;
    document.getElementById('achievement-campaign-name').textContent = campaign.name;
    
    const modal = document.getElementById('achievement-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

// Fecha modal de conquista
function closeAchievementModal() {
    const modal = document.getElementById('achievement-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    currentAchievementPlayer = null;
    currentAchievementCampaign = null;
}

// Fecha ao clicar no overlay
function closeAchievementModalOnOverlay(event) {
    if (event.target.id === 'achievement-modal') {
        closeAchievementModal();
    }
}

// Seleciona e concede uma conquista
function selectAchievement(achievementId) {
    if (!currentAchievementPlayer || !currentAchievementCampaign) return;

    const achievement = ACHIEVEMENTS[achievementId];
    if (!achievement) return;

    // Em um sistema real, você salvaria no servidor/banco de dados
    // Por enquanto, vamos simular salvando localmente
    
    // Adiciona conquista ao usuário (simulação - em produção seria no banco)
    const userAchievements = JSON.parse(localStorage.getItem('userAchievements') || '{}');
    userAchievements[achievementId] = (userAchievements[achievementId] || 0) + 1;
    localStorage.setItem('userAchievements', JSON.stringify(userAchievements));

    // Registra no histórico da campanha
    const campaigns = JSON.parse(localStorage.getItem('campaigns') || '[]');
    const campaign = campaigns.find(c => c.id === currentAchievementCampaign);
    
    if (campaign) {
        if (!campaign.achievementsLog) {
            campaign.achievementsLog = [];
        }
        
        campaign.achievementsLog.push({
            id: Date.now(),
            player: currentAchievementPlayer,
            achievement: achievementId,
            achievementName: achievement.name,
            date: new Date().toISOString(),
            givenBy: currentUser
        });
        
        localStorage.setItem('campaigns', JSON.stringify(campaigns));
    }

    // Feedback visual
    alert(`🏆 Conquista "${achievement.name}" concedida para ${currentAchievementPlayer}!`);

    closeAchievementModal();
    
    // Atualiza a visualização da campanha se estiver aberta
    if (campaign) {
        manageCampaign(campaign.id);
    }
}

// Toggle do menu de opções do membro
function toggleMemberOptions(event, memberName, campaignId) {
    event.stopPropagation();
    
    // Remove menus abertos
    document.querySelectorAll('.member-options-menu').forEach(menu => menu.remove());
    
    // Cria novo menu
    const menu = document.createElement('div');
    menu.className = 'member-options-menu show';
    menu.innerHTML = `
        <button onclick="openAchievementModal('${memberName}', ${campaignId}); closeMemberOptions();">🏆 Dar Conquista</button>
        <button onclick="viewMemberProfile('${memberName}'); closeMemberOptions();">👤 Ver Perfil</button>
    `;
    
    // Posiciona menu
    const btn = event.target;
    const rect = btn.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.top = `${rect.bottom + 5}px`;
    menu.style.left = `${rect.left - 150}px`;
    
    document.body.appendChild(menu);
    
    // Fecha ao clicar fora
    setTimeout(() => {
        document.addEventListener('click', closeMemberOptions);
    }, 100);
}

// Fecha menu de opções
function closeMemberOptions() {
    document.querySelectorAll('.member-options-menu').forEach(menu => menu.remove());
    document.removeEventListener('click', closeMemberOptions);
}

// Ver perfil do membro (placeholder - pode integrar com sistema de perfil existente)
function viewMemberProfile(memberName) {
    alert(`Visualizar perfil de ${memberName}\n\nEsta função pode ser integrada com o sistema de perfil de amigos existente.`);
}

// Função auxiliar para criar conquistas de teste (apenas para demonstração)
function createTestAchievements() {
    const testAchievements = {
        survivor: 2,
        glitch: 1,
        warrior: 3
    };
    localStorage.setItem('userAchievements', JSON.stringify(testAchievements));
    loadUserAchievements();
    alert('Conquistas de teste criadas! Veja na aba Perfil.');
}