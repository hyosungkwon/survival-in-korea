import { TILE_SIZE, MONSTER_INFO, ITEM_DB, SAVE_KEY } from './constants.js';
import { WORLD_MAPS, WORLD_MAP_COORDS } from './maps.js';

let player, gameState, saveGame, switchMap, toggleWorldMap, addLog, equipItem, sellItem, disassembleItem, batchAction, hideItemActionMenu, showEquippedItemActionMenu;

export function injectUIHooks(hooks) {
    player = hooks.player;
    gameState = hooks.gameState;
    saveGame = hooks.saveGame;
    switchMap = hooks.switchMap;
    toggleWorldMap = hooks.toggleWorldMap;
    addLog = hooks.addLog;
    equipItem = hooks.equipItem;
    sellItem = hooks.sellItem;
    disassembleItem = hooks.disassembleItem;
    batchAction = hooks.batchAction;
    hideItemActionMenu = hooks.hideItemActionMenu;
    showEquippedItemActionMenu = hooks.showEquippedItemActionMenu;
}

export function drawPixelArt(ctx, x, y, type, direction, playerImageLoaded, playerImage, monsterImages = {}) {
    ctx.save();
    ctx.translate(x, y);
    let info = MONSTER_INFO[type];
    if (info) ctx.scale(2 * info.size, 2 * info.size);
    else ctx.scale(2, 2);

    if (type === 'Player') {
        if (playerImageLoaded) ctx.drawImage(playerImage, 0, 0, 32, 32);
        else { ctx.fillStyle = '#3498db'; ctx.fillRect(4, 10, 24, 18); ctx.fillStyle = '#ffdbac'; ctx.fillRect(8, 4, 16, 12); }
    } else if (info) {
        if (monsterImages[type] && monsterImages[type].loaded) {
            ctx.drawImage(monsterImages[type].img, 0, 0, 32, 32);
        } else {
            ctx.fillStyle = info.color;
            if (['Slime', 'Beholder', 'GiantAnt'].includes(type)) {
                ctx.beginPath(); ctx.arc(16, 20, 11, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(14, 17, 4, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillRect(4, 4, 24, 24);
                ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(8, 10, 4, 4); ctx.fillRect(20, 10, 4, 4);
            }
        }
    } else if (type === 'Tree') {
        ctx.fillStyle = '#4e342e'; ctx.fillRect(13, 18, 6, 14);
        ctx.fillStyle = '#145a32'; ctx.beginPath(); ctx.arc(16, 10, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#229954'; ctx.beginPath(); ctx.arc(14, 8, 8, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'Rock') {
        ctx.fillStyle = '#2c3e50'; ctx.beginPath(); ctx.moveTo(2, 30); ctx.lineTo(12, 6); ctx.lineTo(26, 10); ctx.lineTo(30, 30); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#7f8c8d'; ctx.beginPath(); ctx.moveTo(12, 6); ctx.lineTo(20, 12); ctx.lineTo(26, 10); ctx.closePath(); ctx.fill();
    } else if (type === 'House') {
        ctx.fillStyle = '#a04000'; ctx.fillRect(2, 10, 28, 20);
        ctx.fillStyle = '#641e16'; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(16, 0); ctx.lineTo(32, 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3e2723'; ctx.fillRect(12, 18, 8, 12);
        ctx.fillStyle = '#5dade2'; ctx.fillRect(5, 15, 5, 5); ctx.fillRect(22, 15, 5, 5);
    } else if (type === 'Bridge') {
        ctx.fillStyle = '#5d4037'; ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = '#3e2723'; ctx.fillRect(0, 0, 32, 4); ctx.fillRect(0, 28, 32, 4);
        for(let i=1; i<4; i++) { ctx.fillStyle='#3e2723'; ctx.fillRect(i*8, 4, 1, 24); }
    }
    ctx.restore();
}

export function updateUI() { 
    let bStr = 0, bInt = 0, bHp = 0;
    if (player.equipment.weapon) { bStr += player.equipment.weapon.stat; bInt += player.equipment.weapon.stat; }
    if (player.equipment.helmet) bHp += player.equipment.helmet.stat;
    if (player.equipment.armor) bHp += player.equipment.armor.stat;
    if (player.equipment.gloves) bHp += player.equipment.gloves.stat;
    if (player.equipment.boots) bHp += player.equipment.boots.stat;

    const tStr = player.str + bStr, tInt = player.int + bInt, tMaxHp = player.maxHp + bHp;
    const patk = Math.floor(tStr * player.level), matk = Math.floor(tInt * player.level);

    const elements = {
        'level-display': `Lv.${player.level}`, 'job-display': player.job, 
        'hp-text': `${player.hp}/${tMaxHp}`, 'mp-text': `${player.mp}/${player.maxMp}`,
        'str-display': player.str, 'int-display': player.int, 'patk-display': patk, 'matk-display': matk,
        'hp-max-display': tMaxHp, 'exp-raw-display': `${player.exp}/${player.maxExp}`, 'gold-amount': player.gold.toLocaleString(),
        'expansion-cost': player.inventoryExpansionCost.toLocaleString()
    };
    for (const [id, val] of Object.entries(elements)) { const el = document.getElementById(id); if (el) el.innerText = val; }
    
    const enhanceBtn = document.getElementById('enhance-str-btn');
    if (enhanceBtn) enhanceBtn.title = `경험치를 소모하여 힘 10 증가 (소모: ${player.strEnhanceCost.toLocaleString()})`;

    const hpFill = document.getElementById('hp-fill'); if (hpFill) hpFill.style.width = `${Math.min(100, (player.hp / tMaxHp) * 100)}%`;
    const mpFill = document.getElementById('mp-fill'); if (mpFill) mpFill.style.width = `${Math.min(100, (player.mp / player.maxMp) * 100)}%`;
    const expFill = document.getElementById('exp-fill'); if (expFill) expFill.style.width = `${(player.exp / player.maxExp) * 100}%`;
    const expText = document.getElementById('exp-text'); if (expText) expText.innerText = `${Math.floor((player.exp / player.maxExp) * 100)}%`;
    updateQuickSlotUI();
}

export function updateQuickSlotUI() {
    if (!player || !player.quickslots) return;
    const slots = document.querySelectorAll('.quick-slot');
    const now = Date.now();

    player.quickslots.forEach((qs, i) => {
        const slot = slots[i];
        const iconEl = slot.querySelector('.slot-icon');
        const cooldownEl = slot.querySelector('.slot-cooldown');
        
        if (!qs) {
            iconEl.innerText = '';
            cooldownEl.style.height = '0%';
            return;
        }

        let cooldownPercent = 0;
        if (qs.type === 'skill') {
            const skill = player.skills[qs.value];
            if (skill) {
                iconEl.innerText = qs.value.toUpperCase(); 
                iconEl.style.color = skill.col;
                const elapsed = now - skill.lastTime;
                if (elapsed < skill.cooldown) {
                    cooldownPercent = (1 - (elapsed / skill.cooldown)) * 100;
                }
            }
        } else if (qs.type === 'item') {
            const itemTemplate = ITEM_DB.consumable.find(it => it.name === qs.value);
            const count = player.inventory.filter(it => it.name === qs.value).reduce((sum, it) => sum + (it.count || 1), 0);
            
            iconEl.innerText = itemTemplate ? itemTemplate.icon : '❓';
            iconEl.style.color = '#fff';
            
            // 아이템 개수 표시용 배지 (없으면 생성)
            let badge = slot.querySelector('.slot-badge');
            if (!badge) {
                badge = document.createElement('div');
                badge.className = 'slot-badge';
                badge.style = "position:absolute; bottom:2px; right:2px; font-size:10px; background:rgba(0,0,0,0.7); color:#fff; padding:0 2px; border-radius:3px; z-index:4;";
                slot.appendChild(badge);
            }
            badge.innerText = count > 0 ? count : '';

            const elapsed = now - player.lastPotionTime;
            const potionCooldown = 10000;
            if (elapsed < potionCooldown) {
                cooldownPercent = (1 - (elapsed / potionCooldown)) * 100;
            }
        }
        
        cooldownEl.style.height = `${cooldownPercent}%`;
    });
}

export function updateInventoryUI(showItemActionMenu) {
    const grid = document.getElementById('inventory-grid');
    if (!grid) return;
    grid.innerHTML = '';
    player.inventory.forEach((item, index) => {
        const slot = document.createElement('div');
        slot.className = 'inventory-item';
        const icon = document.createElement('span');
        icon.innerText = item.icon || '?';
        slot.appendChild(icon);
        
        // 강화 수치 표시
        if (item.enhanceLv > 0) {
            const enhBadge = document.createElement('div');
            enhBadge.style = "position:absolute; top:2px; right:2px; font-size:10px; color:#f1c40f; font-weight:bold; text-shadow:1px 1px 1px #000;";
            enhBadge.innerText = `+${item.enhanceLv}`;
            slot.appendChild(enhBadge);
        }

        if (item.count > 1) {
            const countBadge = document.createElement('div');
            countBadge.style = "position:absolute; bottom:2px; right:2px; font-size:10px; background:rgba(0,0,0,0.7); color:#fff; padding:0 2px; border-radius:3px;";
            countBadge.innerText = item.count;
            slot.appendChild(countBadge);
            slot.style.position = 'relative';
        }
        slot.title = `[${item.grade}] ${item.name}`;
        if (item.grade === '중급') slot.style.borderColor = '#3498db';
        else if (item.grade === '하급') slot.style.borderColor = '#ffffff';
        else slot.style.borderColor = '#95a5a6';
        slot.onclick = (e) => showItemActionMenu(e, index);
        grid.appendChild(slot);
    });
    for (let i = player.inventory.length; i < player.maxInventorySize; i++) {
        const slot = document.createElement('div');
        slot.className = 'inventory-item empty';
        grid.appendChild(slot);
    }
}

export function updateEquipmentUI(unequipItem) {
    for (const type of ['weapon', 'helmet', 'armor', 'gloves', 'boots']) {
        const slot = document.querySelector(`.equip-slot[data-slot="${type}"]`);
        if (!slot) continue;
        const item = player.equipment[type];
        if (item) { 
            slot.innerText = item.icon; 
            slot.title = `[${item.grade}] ${item.name} (+${item.stat})`; 
            if (item.grade === '중급') slot.style.borderColor = '#3498db';
            else if (item.grade === '하급') slot.style.borderColor = '#ffffff';
            else slot.style.borderColor = '#95a5a6';
            slot.onclick = (e) => showEquippedItemActionMenu(e, type);
        }
        else {
            const icons = { weapon: "⚔️", helmet: "🪖", armor: "🛡️", gloves: "🧤", boots: "👞" };
            slot.innerText = icons[type]; slot.style.borderColor = '#444';
            slot.onclick = null;
        }
    }
}

export function drawWorldMap() {
    const canvas = document.getElementById('worldMapCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width/2, canvas.height/2);
    ctx.scale(gameState.worldMapCamera.scale, gameState.worldMapCamera.scale);
    ctx.translate(-gameState.worldMapCamera.x, -gameState.worldMapCamera.y);

    const spacing = 140;
    const boxSize = 50;
    ctx.strokeStyle = '#34495e'; ctx.lineWidth = 2;
    Object.keys(WORLD_MAP_COORDS).forEach(id => {
        const p1 = WORLD_MAP_COORDS[id];
        WORLD_MAPS[id].portals.forEach(pt => {
            const p2 = WORLD_MAP_COORDS[pt.target];
            if(p2) { ctx.beginPath(); ctx.moveTo(p1.x * spacing, p1.y * spacing); ctx.lineTo(p2.x * spacing, p2.y * spacing); ctx.stroke(); }
        });
    });
    Object.keys(WORLD_MAP_COORDS).forEach(id => {
        const p = WORLD_MAP_COORDS[id];
        const isCur = id === gameState.currentMapId;
        const mapData = WORLD_MAPS[id];
        ctx.fillStyle = isCur ? '#f1c40f' : '#3498db';
        ctx.fillRect(p.x * spacing - boxSize/2, p.y * spacing - boxSize/2, boxSize, boxSize);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(p.x * spacing - boxSize/2, p.y * spacing - boxSize/2, boxSize, boxSize);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
        let label = mapData.name;
        if (mapData.monsters && mapData.monsters.length > 0) label += ` (Lv.${mapData.monsters[0].lv})`;
        ctx.fillText(label, p.x * spacing, p.y * spacing + boxSize/2 + 20);
    });
    ctx.restore();
}

export function handleWorldMapClick(e) {
    const canvas = document.getElementById('worldMapCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const worldX = (mx - canvas.width / 2) / gameState.worldMapCamera.scale + gameState.worldMapCamera.x;
    const worldY = (my - canvas.height / 2) / gameState.worldMapCamera.scale + gameState.worldMapCamera.y;
    const spacing = 140, boxSize = 50;
    for (const id in WORLD_MAP_COORDS) {
        const p = WORLD_MAP_COORDS[id];
        if (Math.abs(worldX - p.x * spacing) < boxSize / 2 && Math.abs(worldY - p.y * spacing) < boxSize / 2) {
            const targetMap = WORLD_MAPS[id];
            if (targetMap) { switchMap(id, Math.floor(targetMap.width / 2), Math.floor(targetMap.height / 2)); toggleWorldMap(); addLog('system', `${targetMap.name}(으)로 이동했습니다.`); }
            break;
        }
    }
}

export function updateSkillsUI() {
    const content = document.getElementById('skills-list-content');
    if (!content) return;
    content.innerHTML = '';
    const keys = ['z', 'x', 'c', 'v'];
    keys.forEach(key => {
        const skill = player.skills[key];
        if (!skill) return;
        const div = document.createElement('div');
        div.style = `margin-bottom:10px; padding:10px; background:rgba(0,0,0,0.3); border-left:4px solid ${skill.col}; border-radius:4px;`;
        
        const costTxt = skill.mpCost ? `MP ${skill.mpCost}` : (skill.hpCost === '1%' ? `HP 1%` : `HP ${skill.hpCost}`);
        const damageTxt = key === 'v' ? "소모 체력 비례" : `${skill.mul}배`;
        
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <div style="font-weight:bold; color:${skill.col};">[${key.toUpperCase()}] ${skill.txt}</div>
                <button class="reg-quick-btn" data-type="skill" data-value="${key}" style="padding:2px 6px; font-size:10px; background:#f1c40f; color:#000; border:none; border-radius:3px; cursor:pointer; font-weight:bold;">퀵슬롯 등록</button>
            </div>
            <div style="font-size:12px; color:#bdc3c7;">소모: ${costTxt} | 배율: ${damageTxt}</div>
            <div style="font-size:12px; color:#bdc3c7;">재사용 대기시간: ${skill.cooldown / 1000}초</div>
        `;
        content.appendChild(div);
    });

    document.querySelectorAll('.reg-quick-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = e.target.dataset.type;
            const value = e.target.dataset.value;
            if (window.promptQuickslot) window.promptQuickslot(type, value);
        });
    });
}
