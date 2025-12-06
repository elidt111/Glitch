# 🎲 GLITCH BATTLE MAP - Documentação Completa

## 📋 Visão Geral

O **GLITCH Battle Map** é um módulo completo de mapas interativos para RPG, inspirado no Owlbear Rodeo, totalmente integrado ao sistema GLITCH. Permite que mestres e jogadores compartilhem mapas, movam tokens, gerenciem iniciativa e utilizem fog of war em tempo real.

---

## 🚀 Recursos Implementados

### ✅ Sistema de Mapas Interativos
- ✔️ Upload de mapas (PNG/JPEG/WebP)
- ✔️ Zoom in/out com scroll do mouse
- ✔️ Pan (arrastar) com mouse
- ✔️ Grade ajustável (quadrada)
- ✔️ Visualização separada: Mestre vs Jogador
- ✔️ Fog of War desenhável (pincel revelar/esconder)

### ✅ Sistema de Tokens
- ✔️ Upload de tokens personalizados (PNG com transparência)
- ✔️ Arrastar e soltar tokens no mapa
- ✔️ Redimensionar tokens (0.5x a 3x)
- ✔️ Vincular propriedades: nome, HP, facção
- ✔️ Barra de HP opcional (visual no mapa)
- ✔️ Sistema de facções (Jogador/Inimigo/NPC/Neutro)
- ✔️ Cores de borda por facção

### ✅ Sistema de Iniciativa
- ✔️ Lista lateral de iniciativa
- ✔️ Adicionar/remover combatentes
- ✔️ Ordenação automática (maior → menor)
- ✔️ Botão "Próximo Turno" com destaque visual
- ✔️ Sincronização com tokens no mapa

### ✅ Controle de Visão
- ✔️ Fog of War controlado pelo mestre
- ✔️ Pincel de revelar áreas
- ✔️ Pincel de esconder áreas
- ✔️ Jogadores veem apenas áreas reveladas
- ✔️ Mestre vê tudo sempre

### ✅ Sincronização (Preparado para WebSocket)
- ✔️ Estrutura pronta para Socket.io/Firebase
- ✔️ Sistema de broadcast de updates
- ✔️ Funções `broadcastUpdate()` e `onReceiveUpdate()`
- ✔️ Tipos de sincronização: tokens, iniciativa, zoom, fog

### ✅ Controles de Sessão
- ✔️ Criar sessão (Mestre)
- ✔️ Entrar com código de 6 caracteres (Jogador)
- ✔️ Sistema de permissões (master/player)
- ✔️ Código de sessão único
- ✔️ Salvamento automático no localStorage

### ✅ Interface
- ✔️ Layout estilo Owlbear Rodeo (3 colunas)
- ✔️ Sidebar esquerda: Ferramentas
- ✔️ Canvas central: Mapa interativo
- ✔️ Sidebar direita: Iniciativa + Tokens ativos
- ✔️ Estética cyberpunk (preto + neon azul)
- ✔️ Totalmente responsivo

### ✅ Integração com GLITCH
- ✔️ Botão "Battle Map" na navegação principal
- ✔️ Mesmo sistema de estilos (style.css)
- ✔️ Persistência no localStorage
- ✔️ Preparado para integrar fichas de personagens
- ✔️ Preparado para carregar mapas de campanhas

---

## 🎮 Como Usar

### 1. Criar uma Sessão (Mestre)

1. Acesse `battlemap.html`
2. Clique em **"Criar como Mestre"**
3. Um código de 6 caracteres será gerado (ex: `A3X9K2`)
4. Compartilhe o código com seus jogadores

### 2. Entrar em uma Sessão (Jogador)

1. Acesse `battlemap.html`
2. Digite o código recebido do mestre
3. Clique em **"Entrar como Jogador"**
4. Você verá o mapa sincronizado

### 3. Carregar um Mapa (Mestre)

1. Na sidebar esquerda, seção **"Mapa"**
2. Clique em **"🗺️ Carregar Mapa"**
3. Selecione uma imagem (PNG, JPEG, WebP)
4. O mapa será carregado no canvas

### 4. Adicionar Tokens

1. Clique em **"👤 Adicionar Token"**
2. Selecione uma imagem (PNG recomendado)
3. O token aparece na **Token Library**
4. Clique no token para adicioná-lo ao mapa
5. Arraste para posicionar

### 5. Configurar Token

1. Clique no token no mapa (ou na lista lateral)
2. No painel **"Propriedades"** (direita inferior):
   - **Nome**: Nome do personagem/criatura
   - **HP Atual/Máximo**: Pontos de vida
   - **Tamanho**: Escala do token (1.0x = normal)
   - **Facção**: Jogador/Inimigo/NPC/Neutro
   - **Mostrar HP**: Exibir barra no mapa

### 6. Gerenciar Iniciativa

1. Digite nome e valor de iniciativa
2. Clique em **"+"** para adicionar
3. Clique em **"Ordenar"** para organizar
4. Clique em **"Próximo"** para avançar turnos
5. O token ativo é destacado automaticamente

### 7. Usar Fog of War (Mestre)

1. Selecione a ferramenta **"Revelar"** ou **"Esconder"**
2. Clique e arraste sobre o mapa
3. Áreas reveladas ficam visíveis para jogadores
4. Áreas escondidas aparecem pretas para jogadores

### 8. Medir Distâncias

1. Selecione a ferramenta **"Medir"**
2. Clique no ponto inicial
3. Arraste até o ponto final
4. A distância aparece em pés (5ft por célula)

### 9. Controlar Zoom

- **Scroll do mouse**: Zoom in/out
- **Botões +/-**: Ajuste manual
- **Botão ⊙**: Reset para 100%

### 10. Salvar/Limpar

- **💾 Salvar**: Salva estado atual no localStorage
- **🗑️ Limpar Tudo**: Remove tokens, iniciativa, fog

---

## 🛠️ Arquitetura Técnica

### Arquivos

```
battlemap.html    - Interface HTML
battlemap.css     - Estilos específicos do módulo
battlemap.js      - Lógica completa do sistema
style.css         - Estilos compartilhados do GLITCH
```

### Estado Global (BattleMap)

```javascript
BattleMap = {
    canvas, ctx,           // Canvas principal
    sessionId, userRole,   // Sessão e permissões
    map: {},              // Imagem e transformações
    grid: {},             // Configurações da grade
    tokens: [],           // Tokens no mapa
    tokenLibrary: [],     // Biblioteca de tokens
    initiative: [],       // Lista de iniciativa
    fogCanvas, fogCtx,    // Canvas de fog of war
    currentTool,          // Ferramenta ativa
    mouse: {}             // Estado do mouse
}
```

### Funções Principais

#### Sessão
- `createSession()` - Cria nova sessão como mestre
- `joinSession()` - Entra em sessão existente como jogador
- `generateSessionId()` - Gera código único de 6 caracteres

#### Mapa
- `uploadMap(event)` - Carrega imagem de mapa
- `toggleGrid()` - Liga/desliga grade
- `updateGridSize(size)` - Ajusta tamanho da célula

#### Tokens
- `uploadToken(event)` - Adiciona token à biblioteca
- `addTokenToMap(tokenData)` - Coloca token no mapa
- `selectToken(token)` - Seleciona token
- `updateTokenProperty(prop, value)` - Atualiza propriedade
- `deleteSelectedToken()` - Remove token selecionado

#### Iniciativa
- `addInitiative()` - Adiciona combatente
- `sortInitiative()` - Ordena por valor
- `nextTurn()` - Avança para próximo turno
- `clearInitiative()` - Limpa lista

#### Fog of War
- `drawFog(x, y, reveal)` - Desenha fog (revelar/esconder)
- `clearFogOfWar()` - Revela tudo

#### Renderização
- `render()` - Renderiza frame completo
- `drawGrid(ctx)` - Desenha grade
- `drawTokens(ctx)` - Desenha todos os tokens
- `drawMeasurement(ctx)` - Desenha régua de medição

#### Zoom/Pan
- `zoomIn()`, `zoomOut()`, `resetZoom()`
- `setZoom(scale)` - Define nível de zoom
- `centerCanvas()` - Centraliza canvas no container

#### Persistência
- `saveToLocalStorage()` - Salva estado
- `loadFromLocalStorage()` - Carrega estado salvo

#### Sincronização (Preparado)
- `broadcastUpdate(update)` - Envia update para outros clientes
- `onReceiveUpdate(update)` - Processa update recebido

---

## 🔌 Integração com WebSocket (Próximo Passo)

### Exemplo com Socket.io

```javascript
// Conectar
function connectWebSocket(sessionId) {
    BattleMap.ws = io('https://seu-servidor.com');
    
    BattleMap.ws.emit('join-session', {
        sessionId: sessionId,
        username: BattleMap.username,
        role: BattleMap.userRole
    });
    
    BattleMap.ws.on('update', (data) => {
        onReceiveUpdate(data);
    });
}

// Modificar broadcastUpdate
function broadcastUpdate(update) {
    if (BattleMap.ws && BattleMap.ws.connected) {
        BattleMap.ws.emit('broadcast', {
            sessionId: BattleMap.sessionId,
            ...update
        });
    }
}
```

### Exemplo com Firebase Realtime Database

```javascript
// Conectar
function connectFirebase(sessionId) {
    const db = firebase.database();
    const sessionRef = db.ref(`sessions/${sessionId}`);
    
    // Escutar mudanças
    sessionRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            BattleMap.tokens = data.tokens || [];
            BattleMap.initiative = data.initiative || [];
            render();
        }
    });
}

// Modificar broadcastUpdate
function broadcastUpdate(update) {
    const db = firebase.database();
    const sessionRef = db.ref(`sessions/${BattleMap.sessionId}`);
    
    sessionRef.update({
        [update.type]: update.data,
        lastUpdate: Date.now()
    });
}
```

---

## 🎨 Personalização

### Cores de Facção

Edite em `battlemap.js`, função `drawTokens()`:

```javascript
const colors = {
    player: '#00ff00',    // Verde
    enemy: '#ff0000',     // Vermelho
    npc: '#ffff00',       // Amarelo
    neutral: '#888888'    // Cinza
};
```

### Tamanho do Pincel de Fog

```javascript
BattleMap.brushSize = 50; // Pixels
```

### Limites de Zoom

```javascript
BattleMap.map.minScale = 0.1;  // 10%
BattleMap.map.maxScale = 5;    // 500%
```

### Conversão de Distância

Atualmente: 1 célula = 5 pés

Modificar em `calculateDistance()`:

```javascript
const feet = Math.round((pixels / BattleMap.grid.size) * 5);
// Trocar 5 por outro valor (metros, yards, etc)
```

---

## 📦 Integração com Sistema GLITCH

### Carregar Personagens como Tokens

```javascript
function importCharacterAsToken(characterId) {
    const characters = JSON.parse(localStorage.getItem('characters') || '[]');
    const char = characters.find(c => c.id === characterId);
    
    if (char) {
        const token = {
            id: Date.now(),
            name: char.name,
            image: char.avatar, // Usar avatar do personagem
            src: char.avatar,
            x: BattleMap.canvas.width / 2,
            y: BattleMap.canvas.height / 2,
            size: 1,
            faction: 'player',
            hpCurrent: char.hpCurrent || 100,
            hpMax: char.hpMax || 100,
            showHP: true,
            visible: true
        };
        
        BattleMap.tokens.push(token);
        render();
        renderActiveTokens();
    }
}
```

### Salvar Sessão em Campanha

```javascript
function saveSessionToCampaign(campaignId) {
    const campaigns = JSON.parse(localStorage.getItem('campaigns') || '[]');
    const campaign = campaigns.find(c => c.id === campaignId);
    
    if (campaign) {
        campaign.battleMaps = campaign.battleMaps || [];
        campaign.battleMaps.push({
            id: BattleMap.sessionId,
            tokens: BattleMap.tokens,
            initiative: BattleMap.initiative,
            timestamp: Date.now()
        });
        
        localStorage.setItem('campaigns', JSON.stringify(campaigns));
    }
}
```

---

## 🐛 Troubleshooting

### O mapa não carrega
- Verifique se a imagem é um formato válido (PNG, JPEG, WebP)
- Confirme que o arquivo não é muito grande (recomendado < 5MB)

### Tokens não aparecem
- Certifique-se de clicar no token na biblioteca após upload
- Verifique se a imagem carregou corretamente

### Fog of war não funciona
- Apenas o **Mestre** pode usar as ferramentas de fog
- Verifique se a ferramenta "Revelar" ou "Esconder" está selecionada

### Iniciativa não atualiza
- Clique em "Ordenar" após adicionar novos combatentes
- Verifique se o valor de iniciativa é um número válido

### Zoom não responde
- Use scroll do mouse sobre o canvas
- Limites: 10% a 500%

---

## 🚀 Roadmap Futuro

### Fase 2 - Sincronização Real
- [ ] Implementar WebSocket com Socket.io
- [ ] Sistema de reconnect automático
- [ ] Cursor de outros jogadores visível
- [ ] Chat integrado no mapa

### Fase 3 - Recursos Avançados
- [ ] Line of Sight (campo de visão por token)
- [ ] Iluminação dinâmica (luz de tochas, visão no escuro)
- [ ] Grade hexagonal
- [ ] Régua com opções de medida (diagonal, Manhattan)
- [ ] Templates de área (cone, círculo, linha)

### Fase 4 - Automação
- [ ] Calcular alcance de ataques automaticamente
- [ ] Sistemas de regras (D&D 5e, Pathfinder)
- [ ] Rolagem de dados integrada ao mapa
- [ ] Aplicar dano automático em tokens

### Fase 5 - Conteúdo
- [ ] Biblioteca de mapas pré-fabricados
- [ ] Biblioteca de tokens (monstros, NPCs)
- [ ] Importar de Roll20/Foundry VTT
- [ ] Marketplace de assets

---

## 📞 Suporte

Para dúvidas ou sugestões sobre o módulo Battle Map:

- Sistema: GLITCH RPG Platform
- Versão: 1.0.0
- Última atualização: 2025

---

## 📄 Licença

Este módulo faz parte do sistema GLITCH e segue a mesma licença do projeto principal.

---

**🎲 Boas sessões! Que os dados estejam a seu favor!**
