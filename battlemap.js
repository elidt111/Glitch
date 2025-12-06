// ===== GLITCH BATTLEMAP - Sistema Completo de Mapas Interativos =====

// ===== ESTADO GLOBAL =====
const BattleMap = {
    // Canvas e contexto
    canvas: null,
    ctx: null,
    container: null,
    
    // Sessão
    sessionId: null,
    userRole: 'player', // 'master' ou 'player'
    username: localStorage.getItem('username') || 'Usuário',
    
    // Mapa
    map: {
        image: null,
        loaded: false,
        x: 0,
        y: 0,
        scale: 1,
        minScale: 0.1,
        maxScale: 5
    },
    
    // Grade
    grid: {
        enabled: false,
        size: 50,
        type: 'square' // 'square' ou 'hex'
    },
    
    // Tokens
    tokens: [],
    tokenLibrary: [],
    selectedToken: null,
    draggingToken: null,
    
    // Iniciativa
    initiative: [],
    currentTurn: -1,
    
    // Fog of War
    fogCanvas: null,
    fogCtx: null,
    fogRevealed: [],
    
    // Ferramentas
    currentTool: 'select', // 'select', 'measure', 'fog-reveal', 'fog-hide'
    
    // Mouse
    mouse: {
        x: 0,
        y: 0,
        worldX: 0,
        worldY: 0,
        isDown: false,
        startX: 0,
        startY: 0
    },
    
    // Medição
    measuring: {
        active: false,
        startX: 0,
        startY: 0,
        endX: 0,
        endY: 0
    },
    
    // Pincel Fog
    brushSize: 50,
    
    // WebSocket (simulado)
    ws: null,
    updateQueue: []
};

// ===== INICIALIZAÇÃO =====
window.addEventListener('DOMContentLoaded', () => {
    initBattleMap();
});

function initBattleMap() {
    BattleMap.canvas = document.getElementById('map-canvas');
    BattleMap.ctx = BattleMap.canvas.getContext('2d');
    BattleMap.container = document.getElementById('map-canvas-container');
    
    // Canvas para Fog of War
    BattleMap.fogCanvas = document.createElement('canvas');
    BattleMap.fogCanvas.width = BattleMap.canvas.width;
    BattleMap.fogCanvas.height = BattleMap.canvas.height;
    BattleMap.fogCtx = BattleMap.fogCanvas.getContext('2d');
    
    // Inicializa fog completamente escuro
    BattleMap.fogCtx.fillStyle = '#000';
    BattleMap.fogCtx.fillRect(0, 0, BattleMap.fogCanvas.width, BattleMap.fogCanvas.height);
    
    // Event listeners
    setupEventListeners();
    
    // Carregar dados salvos
    loadFromLocalStorage();
    
    // Renderizar
    centerCanvas();
    render();
    
    // Username
    document.getElementById('username-display').textContent = BattleMap.username;
    
    console.log('🎲 GLITCH BattleMap inicializado!');
}

function setupEventListeners() {
    const canvas = BattleMap.canvas;
    const container = BattleMap.container;
    
    // Mouse events
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    
    // Teclado
    document.addEventListener('keydown', onKeyDown);
    
    // Resize
    window.addEventListener('resize', () => {
        centerCanvas();
        render();
    });
}

// ===== SESSÃO =====
function createSession() {
    BattleMap.sessionId = generateSessionId();
    BattleMap.userRole = 'master';
    
    document.getElementById('current-session-id').textContent = BattleMap.sessionId;
    document.getElementById('user-role-badge').textContent = 'MESTRE';
    document.body.classList.add('is-master');
    
    closeModal('session-modal');
    
    alert(`Sessão criada!\n\nCódigo: ${BattleMap.sessionId}\n\nCompartilhe este código com seus jogadores.`);
    
    saveToLocalStorage();
}

function joinSession() {
    const code = document.getElementById('session-code-input').value.trim().toUpperCase();
    
    if (!code || code.length !== 6) {
        alert('Por favor, insira um código válido de 6 caracteres.');
        return;
    }
    
    BattleMap.sessionId = code;
    BattleMap.userRole = 'player';
    
    document.getElementById('current-session-id').textContent = BattleMap.sessionId;
    document.getElementById('user-role-badge').textContent = 'JOGADOR';
    document.body.classList.remove('is-master');
    
    closeModal('session-modal');
    
    alert(`Conectado à sessão ${BattleMap.sessionId}!`);
    
    // Aqui seria a conexão WebSocket real
    // connectWebSocket(code);
}

function generateSessionId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

// ===== FERRAMENTAS =====
function selectTool(tool) {
    BattleMap.currentTool = tool;
    
    // Atualiza UI
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const toolBtn = document.getElementById(`tool-${tool}`);
    if (toolBtn) {
        toolBtn.classList.add('active');
    }
    
    // Reset medição
    BattleMap.measuring.active = false;
    document.getElementById('measurement-display').style.display = 'none';
}

// ===== MAPA =====
function uploadMap(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            BattleMap.map.image = img;
            BattleMap.map.loaded = true;
            BattleMap.map.x = 0;
            BattleMap.map.y = 0;
            BattleMap.map.scale = 1;
            
            // Ajusta canvas ao tamanho da imagem
            BattleMap.canvas.width = Math.max(img.width, 2000);
            BattleMap.canvas.height = Math.max(img.height, 2000);
            BattleMap.fogCanvas.width = BattleMap.canvas.width;
            BattleMap.fogCanvas.height = BattleMap.canvas.height;
            
            // Reinicia fog
            BattleMap.fogCtx.fillStyle = '#000';
            BattleMap.fogCtx.fillRect(0, 0, BattleMap.fogCanvas.width, BattleMap.fogCanvas.height);
            
            centerCanvas();
            render();
            
            broadcastUpdate({ type: 'map', data: e.target.result });
            saveToLocalStorage();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function toggleGrid() {
    BattleMap.grid.enabled = !BattleMap.grid.enabled;
    document.getElementById('grid-status').textContent = `Grade: ${BattleMap.grid.enabled ? 'ON' : 'OFF'}`;
    render();
    broadcastUpdate({ type: 'grid', data: BattleMap.grid });
}

function updateGridSize(size) {
    BattleMap.grid.size = parseInt(size);
    render();
    broadcastUpdate({ type: 'grid', data: BattleMap.grid });
}

// ===== TOKENS =====
function uploadToken(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            const token = {
                id: Date.now(),
                name: file.name.replace(/\.[^/.]+$/, ''),
                image: img,
                src: e.target.result,
                inLibrary: true
            };
            
            BattleMap.tokenLibrary.push(token);
            renderTokenLibrary();
            saveToLocalStorage();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function renderTokenLibrary() {
    const container = document.getElementById('token-library');
    container.innerHTML = '';
    
    BattleMap.tokenLibrary.forEach(token => {
        const item = document.createElement('div');
        item.className = 'token-item';
        item.draggable = true;
        item.innerHTML = `
            <img src="${token.src}" alt="${token.name}">
            <span>${token.name}</span>
        `;
        
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('tokenId', token.id);
        });
        
        item.addEventListener('click', () => {
            addTokenToMap(token);
        });
        
        container.appendChild(item);
    });
}

function addTokenToMap(tokenData) {
    const token = {
        id: Date.now(),
        name: tokenData.name,
        image: tokenData.image,
        src: tokenData.src,
        x: BattleMap.canvas.width / 2,
        y: BattleMap.canvas.height / 2,
        size: 1,
        faction: 'player',
        hpCurrent: 100,
        hpMax: 100,
        showHP: false,
        visible: true
    };
    
    BattleMap.tokens.push(token);
    render();
    renderActiveTokens();
    broadcastUpdate({ type: 'tokens', data: BattleMap.tokens });
    saveToLocalStorage();
}

function renderActiveTokens() {
    const container = document.getElementById('active-tokens-list');
    
    if (BattleMap.tokens.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhum token no mapa</p>';
        return;
    }
    
    container.innerHTML = '';
    
    BattleMap.tokens.forEach(token => {
        const item = document.createElement('div');
        item.className = 'active-token-item';
        if (BattleMap.selectedToken?.id === token.id) {
            item.classList.add('selected');
        }
        
        const hpPercent = (token.hpCurrent / token.hpMax) * 100;
        
        item.innerHTML = `
            <img src="${token.src}" alt="${token.name}">
            <div class="active-token-info">
                <div class="active-token-name">${token.name}</div>
                <div class="active-token-hp">HP: ${token.hpCurrent}/${token.hpMax}</div>
                <div class="hp-bar">
                    <div class="hp-bar-fill" style="width: ${hpPercent}%"></div>
                </div>
            </div>
        `;
        
        item.addEventListener('click', () => {
            selectToken(token);
        });
        
        container.appendChild(item);
    });
}

function selectToken(token) {
    BattleMap.selectedToken = token;
    renderActiveTokens();
    showTokenProperties(token);
    render();
}

function showTokenProperties(token) {
    const panel = document.getElementById('token-properties');
    panel.style.display = 'block';
    
    document.getElementById('prop-name').value = token.name;
    document.getElementById('prop-hp-current').value = token.hpCurrent;
    document.getElementById('prop-hp-max').value = token.hpMax;
    document.getElementById('prop-size').value = token.size;
    document.getElementById('prop-size-value').textContent = `${token.size.toFixed(1)}x`;
    document.getElementById('prop-faction').value = token.faction;
    document.getElementById('prop-show-hp').checked = token.showHP;
}

function updateTokenProperty(prop, value) {
    if (!BattleMap.selectedToken) return;
    
    if (prop === 'size') {
        BattleMap.selectedToken[prop] = parseFloat(value);
        document.getElementById('prop-size-value').textContent = `${value}x`;
    } else if (prop === 'showHP') {
        BattleMap.selectedToken[prop] = value;
    } else if (prop === 'hpCurrent' || prop === 'hpMax') {
        BattleMap.selectedToken[prop] = parseInt(value);
    } else {
        BattleMap.selectedToken[prop] = value;
    }
    
    render();
    renderActiveTokens();
    broadcastUpdate({ type: 'tokens', data: BattleMap.tokens });
    saveToLocalStorage();
}

function deleteSelectedToken() {
    if (!BattleMap.selectedToken) return;
    
    if (!confirm(`Remover token "${BattleMap.selectedToken.name}"?`)) return;
    
    BattleMap.tokens = BattleMap.tokens.filter(t => t.id !== BattleMap.selectedToken.id);
    BattleMap.selectedToken = null;
    
    document.getElementById('token-properties').style.display = 'none';
    
    render();
    renderActiveTokens();
    broadcastUpdate({ type: 'tokens', data: BattleMap.tokens });
    saveToLocalStorage();
}

// ===== INICIATIVA =====
function addInitiative() {
    const name = document.getElementById('init-name').value.trim();
    const value = parseInt(document.getElementById('init-value').value);
    
    if (!name || isNaN(value)) {
        alert('Preencha nome e valor da iniciativa.');
        return;
    }
    
    BattleMap.initiative.push({
        id: Date.now(),
        name: name,
        value: value,
        active: false
    });
    
    document.getElementById('init-name').value = '';
    document.getElementById('init-value').value = '';
    
    sortInitiative();
    renderInitiative();
    broadcastUpdate({ type: 'initiative', data: BattleMap.initiative });
    saveToLocalStorage();
}

function sortInitiative() {
    BattleMap.initiative.sort((a, b) => b.value - a.value);
    renderInitiative();
}

function renderInitiative() {
    const container = document.getElementById('initiative-list');
    
    if (BattleMap.initiative.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhuma iniciativa registrada</p>';
        return;
    }
    
    container.innerHTML = '';
    
    BattleMap.initiative.forEach((init, index) => {
        const item = document.createElement('div');
        item.className = 'initiative-item';
        if (init.active) {
            item.classList.add('active');
        }
        
        item.innerHTML = `
            <div class="initiative-item-info">
                <div class="initiative-value">${init.value}</div>
                <div>${init.name}</div>
            </div>
            <div class="initiative-item-actions">
                ${BattleMap.userRole === 'master' ? `
                    <button class="btn-small btn-danger" onclick="removeInitiative(${init.id})">×</button>
                ` : ''}
            </div>
        `;
        
        container.appendChild(item);
    });
}

function removeInitiative(id) {
    BattleMap.initiative = BattleMap.initiative.filter(i => i.id !== id);
    renderInitiative();
    broadcastUpdate({ type: 'initiative', data: BattleMap.initiative });
    saveToLocalStorage();
}

function clearInitiative() {
    if (!confirm('Limpar toda a lista de iniciativa?')) return;
    
    BattleMap.initiative = [];
    BattleMap.currentTurn = -1;
    renderInitiative();
    broadcastUpdate({ type: 'initiative', data: BattleMap.initiative });
    saveToLocalStorage();
}

function nextTurn() {
    if (BattleMap.initiative.length === 0) return;
    
    // Remove active do turno anterior
    BattleMap.initiative.forEach(init => init.active = false);
    
    // Avança para próximo
    BattleMap.currentTurn = (BattleMap.currentTurn + 1) % BattleMap.initiative.length;
    BattleMap.initiative[BattleMap.currentTurn].active = true;
    
    renderInitiative();
    
    // Destaca token se existir
    const currentName = BattleMap.initiative[BattleMap.currentTurn].name;
    const token = BattleMap.tokens.find(t => t.name === currentName);
    if (token) {
        selectToken(token);
    }
    
    broadcastUpdate({ type: 'initiative', data: BattleMap.initiative });
    render();
}

// ===== ZOOM E PAN =====
function zoomIn() {
    setZoom(BattleMap.map.scale * 1.2);
}

function zoomOut() {
    setZoom(BattleMap.map.scale / 1.2);
}

function resetZoom() {
    setZoom(1);
    BattleMap.map.x = 0;
    BattleMap.map.y = 0;
    centerCanvas();
    render();
}

function setZoom(scale) {
    scale = Math.max(BattleMap.map.minScale, Math.min(BattleMap.map.maxScale, scale));
    BattleMap.map.scale = scale;
    
    document.getElementById('zoom-level').textContent = `${Math.round(scale * 100)}%`;
    
    centerCanvas();
    render();
    broadcastUpdate({ type: 'zoom', data: { scale, x: BattleMap.map.x, y: BattleMap.map.y } });
}

function centerCanvas() {
    const rect = BattleMap.container.getBoundingClientRect();
    const canvasWidth = BattleMap.canvas.width * BattleMap.map.scale;
    const canvasHeight = BattleMap.canvas.height * BattleMap.map.scale;
    
    BattleMap.canvas.style.transform = `translate(-50%, -50%) translate(${BattleMap.map.x}px, ${BattleMap.map.y}px) scale(${BattleMap.map.scale})`;
}

// ===== FOG OF WAR =====
function clearFogOfWar() {
    if (!confirm('Revelar todo o mapa?')) return;
    
    BattleMap.fogCtx.clearRect(0, 0, BattleMap.fogCanvas.width, BattleMap.fogCanvas.height);
    render();
    broadcastUpdate({ type: 'fog', data: 'clear' });
}

function drawFog(x, y, reveal) {
    const ctx = BattleMap.fogCtx;
    
    ctx.globalCompositeOperation = reveal ? 'destination-out' : 'source-over';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(x, y, BattleMap.brushSize, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.globalCompositeOperation = 'source-over';
}

// ===== MOUSE EVENTS =====
function onMouseDown(e) {
    const rect = BattleMap.canvas.getBoundingClientRect();
    BattleMap.mouse.x = e.clientX - rect.left;
    BattleMap.mouse.y = e.clientY - rect.top;
    BattleMap.mouse.isDown = true;
    BattleMap.mouse.startX = BattleMap.mouse.x;
    BattleMap.mouse.startY = BattleMap.mouse.y;
    
    // Converte para coordenadas do mundo
    const worldX = (BattleMap.mouse.x - rect.width / 2) / BattleMap.map.scale - BattleMap.map.x / BattleMap.map.scale;
    const worldY = (BattleMap.mouse.y - rect.height / 2) / BattleMap.map.scale - BattleMap.map.y / BattleMap.map.scale;
    
    BattleMap.mouse.worldX = worldX;
    BattleMap.mouse.worldY = worldY;
    
    if (BattleMap.currentTool === 'select') {
        // Tenta selecionar token
        const token = getTokenAtPosition(worldX, worldY);
        if (token) {
            selectToken(token);
            BattleMap.draggingToken = token;
        } else {
            BattleMap.selectedToken = null;
            document.getElementById('token-properties').style.display = 'none';
            renderActiveTokens();
        }
    } else if (BattleMap.currentTool === 'measure') {
        BattleMap.measuring.active = true;
        BattleMap.measuring.startX = worldX;
        BattleMap.measuring.startY = worldY;
        BattleMap.measuring.endX = worldX;
        BattleMap.measuring.endY = worldY;
        document.getElementById('measurement-display').style.display = 'block';
    } else if (BattleMap.currentTool === 'fog-reveal' || BattleMap.currentTool === 'fog-hide') {
        if (BattleMap.userRole === 'master') {
            drawFog(worldX, worldY, BattleMap.currentTool === 'fog-reveal');
            render();
        }
    }
}

function onMouseMove(e) {
    const rect = BattleMap.canvas.getBoundingClientRect();
    BattleMap.mouse.x = e.clientX - rect.left;
    BattleMap.mouse.y = e.clientY - rect.top;
    
    // Converte para coordenadas do mundo
    const worldX = (BattleMap.mouse.x - rect.width / 2) / BattleMap.map.scale - BattleMap.map.x / BattleMap.map.scale;
    const worldY = (BattleMap.mouse.y - rect.height / 2) / BattleMap.map.scale - BattleMap.map.y / BattleMap.map.scale;
    
    BattleMap.mouse.worldX = worldX;
    BattleMap.mouse.worldY = worldY;
    
    // Atualiza coordenadas na UI
    document.getElementById('mouse-coords').textContent = `X: ${Math.round(worldX)}, Y: ${Math.round(worldY)}`;
    
    if (BattleMap.mouse.isDown) {
        if (BattleMap.currentTool === 'select' && BattleMap.draggingToken) {
            // Arrasta token
            BattleMap.draggingToken.x = worldX;
            BattleMap.draggingToken.y = worldY;
            render();
        } else if (BattleMap.currentTool === 'select' && !BattleMap.draggingToken) {
            // Pan do mapa
            const dx = e.movementX;
            const dy = e.movementY;
            BattleMap.map.x += dx;
            BattleMap.map.y += dy;
            centerCanvas();
        } else if (BattleMap.currentTool === 'measure') {
            BattleMap.measuring.endX = worldX;
            BattleMap.measuring.endY = worldY;
            
            const dist = calculateDistance(
                BattleMap.measuring.startX,
                BattleMap.measuring.startY,
                BattleMap.measuring.endX,
                BattleMap.measuring.endY
            );
            
            document.getElementById('measurement-display').textContent = `Distância: ${dist} ft`;
            render();
        } else if (BattleMap.currentTool === 'fog-reveal' || BattleMap.currentTool === 'fog-hide') {
            if (BattleMap.userRole === 'master') {
                drawFog(worldX, worldY, BattleMap.currentTool === 'fog-reveal');
                render();
            }
        }
    }
}

function onMouseUp(e) {
    if (BattleMap.draggingToken) {
        broadcastUpdate({ type: 'tokens', data: BattleMap.tokens });
        saveToLocalStorage();
    }
    
    BattleMap.mouse.isDown = false;
    BattleMap.draggingToken = null;
    
    if (BattleMap.currentTool === 'measure') {
        // Mantém medição visível
    }
}

function onWheel(e) {
    e.preventDefault();
    
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(BattleMap.map.scale * delta);
}

function onKeyDown(e) {
    // ESC para desselecionar
    if (e.key === 'Escape') {
        BattleMap.selectedToken = null;
        BattleMap.measuring.active = false;
        document.getElementById('token-properties').style.display = 'none';
        document.getElementById('measurement-display').style.display = 'none';
        renderActiveTokens();
        render();
    }
    
    // Delete para remover token
    if (e.key === 'Delete' && BattleMap.selectedToken && BattleMap.userRole === 'master') {
        deleteSelectedToken();
    }
}

// ===== HELPERS =====
function getTokenAtPosition(x, y) {
    for (let i = BattleMap.tokens.length - 1; i >= 0; i--) {
        const token = BattleMap.tokens[i];
        const size = BattleMap.grid.size * token.size;
        const dx = x - token.x;
        const dy = y - token.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < size / 2) {
            return token;
        }
    }
    return null;
}

function calculateDistance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const pixels = Math.sqrt(dx * dx + dy * dy);
    const feet = Math.round((pixels / BattleMap.grid.size) * 5);
    return feet;
}

// ===== RENDERIZAÇÃO =====
function render() {
    const ctx = BattleMap.ctx;
    const canvas = BattleMap.canvas;
    
    // Limpa canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Desenha mapa
    if (BattleMap.map.loaded && BattleMap.map.image) {
        ctx.drawImage(BattleMap.map.image, 0, 0);
    }
    
    // Desenha grade
    if (BattleMap.grid.enabled) {
        drawGrid(ctx);
    }
    
    // Desenha tokens
    drawTokens(ctx);
    
    // Desenha fog of war (apenas para jogadores ou se mestre quiser visualizar)
    if (BattleMap.userRole === 'player') {
        ctx.globalAlpha = 0.8;
        ctx.drawImage(BattleMap.fogCanvas, 0, 0);
        ctx.globalAlpha = 1;
    }
    
    // Desenha medição
    if (BattleMap.measuring.active) {
        drawMeasurement(ctx);
    }
}

function drawGrid(ctx) {
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)';
    ctx.lineWidth = 1;
    
    const size = BattleMap.grid.size;
    
    // Linhas verticais
    for (let x = 0; x < BattleMap.canvas.width; x += size) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, BattleMap.canvas.height);
        ctx.stroke();
    }
    
    // Linhas horizontais
    for (let y = 0; y < BattleMap.canvas.height; y += size) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(BattleMap.canvas.width, y);
        ctx.stroke();
    }
}

function drawTokens(ctx) {
    BattleMap.tokens.forEach(token => {
        const size = BattleMap.grid.size * token.size;
        const x = token.x;
        const y = token.y;
        
        // Borda de facção
        const colors = {
            player: '#00ff00',
            enemy: '#ff0000',
            npc: '#ffff00',
            neutral: '#888888'
        };
        
        ctx.strokeStyle = colors[token.faction] || '#ffffff';
        ctx.lineWidth = 4;
        
        // Token selecionado
        if (BattleMap.selectedToken?.id === token.id) {
            ctx.lineWidth = 6;
            ctx.strokeStyle = '#00e5ff';
        }
        
        // Desenha imagem circular
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(token.image, x - size / 2, y - size / 2, size, size);
        ctx.restore();
        
        // Borda
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.stroke();
        
        // Nome
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText(token.name, x, y + size / 2 + 20);
        
        // Barra de HP
        if (token.showHP) {
            const barWidth = size;
            const barHeight = 8;
            const barX = x - barWidth / 2;
            const barY = y + size / 2 + 5;
            const hpPercent = token.hpCurrent / token.hpMax;
            
            ctx.fillStyle = '#000';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
            gradient.addColorStop(0, '#ff0000');
            gradient.addColorStop(0.5, '#ffff00');
            gradient.addColorStop(1, '#00ff00');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
            
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.strokeRect(barX, barY, barWidth, barHeight);
            
            // Texto HP
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px Orbitron';
            ctx.fillText(`${token.hpCurrent}/${token.hpMax}`, x, barY + barHeight + 15);
        }
    });
}

function drawMeasurement(ctx) {
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 5]);
    
    ctx.beginPath();
    ctx.moveTo(BattleMap.measuring.startX, BattleMap.measuring.startY);
    ctx.lineTo(BattleMap.measuring.endX, BattleMap.measuring.endY);
    ctx.stroke();
    
    ctx.setLineDash([]);
    
    // Pontos
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(BattleMap.measuring.startX, BattleMap.measuring.startY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(BattleMap.measuring.endX, BattleMap.measuring.endY, 8, 0, Math.PI * 2);
    ctx.fill();
}

// ===== SESSÃO E PERSISTÊNCIA =====
function saveSession() {
    saveToLocalStorage();
    alert('Sessão salva com sucesso!');
}

function clearMap() {
    if (!confirm('Limpar TODO o mapa (tokens, iniciativa, fog)?\n\nEsta ação não pode ser desfeita.')) return;
    
    BattleMap.tokens = [];
    BattleMap.initiative = [];
    BattleMap.selectedToken = null;
    BattleMap.currentTurn = -1;
    
    BattleMap.fogCtx.fillStyle = '#000';
    BattleMap.fogCtx.fillRect(0, 0, BattleMap.fogCanvas.width, BattleMap.fogCanvas.height);
    
    renderActiveTokens();
    renderInitiative();
    render();
    
    document.getElementById('token-properties').style.display = 'none';
    
    saveToLocalStorage();
    broadcastUpdate({ type: 'clear' });
}

function saveToLocalStorage() {
    const data = {
        sessionId: BattleMap.sessionId,
        userRole: BattleMap.userRole,
        tokens: BattleMap.tokens.map(t => ({
            ...t,
            image: null,
            src: t.src
        })),
        tokenLibrary: BattleMap.tokenLibrary.map(t => ({
            ...t,
            image: null,
            src: t.src
        })),
        initiative: BattleMap.initiative,
        grid: BattleMap.grid,
        map: {
            ...BattleMap.map,
            image: null
        }
    };
    
    localStorage.setItem('glitch_battlemap', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('glitch_battlemap');
    if (!saved) return;
    
    try {
        const data = JSON.parse(saved);
        
        // Restaura tokens
        if (data.tokens) {
            BattleMap.tokens = data.tokens.map(t => {
                const img = new Image();
                img.src = t.src;
                return { ...t, image: img };
            });
            renderActiveTokens();
        }
        
        // Restaura library
        if (data.tokenLibrary) {
            BattleMap.tokenLibrary = data.tokenLibrary.map(t => {
                const img = new Image();
                img.src = t.src;
                return { ...t, image: img };
            });
            renderTokenLibrary();
        }
        
        // Restaura iniciativa
        if (data.initiative) {
            BattleMap.initiative = data.initiative;
            renderInitiative();
        }
        
        // Restaura grid
        if (data.grid) {
            BattleMap.grid = data.grid;
            document.getElementById('grid-status').textContent = `Grade: ${BattleMap.grid.enabled ? 'ON' : 'OFF'}`;
            document.getElementById('grid-size').value = BattleMap.grid.size;
        }
        
        render();
    } catch (e) {
        console.error('Erro ao carregar dados salvos:', e);
    }
}

// ===== WEBSOCKET (SIMULADO) =====
function broadcastUpdate(update) {
    // Em produção, enviaria via WebSocket
    // ws.send(JSON.stringify(update));
    
    // Por enquanto, apenas loga
    console.log('📡 Broadcast:', update.type);
}

// Simulação de receber updates
function onReceiveUpdate(update) {
    switch (update.type) {
        case 'tokens':
            BattleMap.tokens = update.data;
            renderActiveTokens();
            render();
            break;
        case 'initiative':
            BattleMap.initiative = update.data;
            renderInitiative();
            break;
        case 'zoom':
            BattleMap.map.scale = update.data.scale;
            BattleMap.map.x = update.data.x;
            BattleMap.map.y = update.data.y;
            centerCanvas();
            render();
            break;
        case 'grid':
            BattleMap.grid = update.data;
            render();
            break;
        case 'fog':
            // Atualizar fog
            render();
            break;
        case 'clear':
            clearMap();
            break;
    }
}

// ===== INTEGRAÇÃO COM SISTEMA PRINCIPAL =====
function loadCharactersFromCampaign() {
    // Carrega personagens da campanha atual e cria tokens automaticamente
    const campaigns = JSON.parse(localStorage.getItem('campaigns') || '[]');
    const characters = JSON.parse(localStorage.getItem('characters') || '[]');
    
    // Aqui você pode implementar a lógica para importar fichas
    console.log('📋 Integração com sistema principal disponível');
}

function exportSessionToCampaign() {
    // Salva o estado da sessão no banco de dados da campanha
    const sessionData = {
        id: BattleMap.sessionId,
        tokens: BattleMap.tokens,
        initiative: BattleMap.initiative,
        timestamp: Date.now()
    };
    
    // Salvar no sistema principal
    console.log('💾 Exportando sessão para campanha:', sessionData);
}
