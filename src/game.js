import { TILE_SIZE, MOVEMENT_COOLDOWN, ATTACK_COOLDOWN, SAVE_KEY, ITEM_DB, MONSTER_INFO } from './constants.js';
import { WORLD_MAPS, WORLD_MAP_COORDS } from './maps.js';
import { Player, Enemy, Particle, injectHooks } from './entities.js';
import { injectUIHooks, drawPixelArt, updateUI, updateInventoryUI, updateEquipmentUI, drawWorldMap, handleWorldMapClick, updateSkillsUI } from './ui.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Asset Loading ---
const playerImage = new Image();
playerImage.src = 'src/char/warrior.png?v=' + Date.now();
let playerImageLoaded = false;
playerImage.onload = () => { playerImageLoaded = true; };

const monsterImages = {};
Object.entries(MONSTER_INFO).forEach(([type, info]) => {
    if (info.image) {
        const img = new Image();
        img.src = info.image + '?v=' + Date.now();
        monsterImages[type] = { img, loaded: false };
        img.onload = () => { monsterImages[type].loaded = true; };
    }
});

// --- Game State ---
let lastMoveTime = 0;
let lastAttackTime = 0;
const keys = {};

const gameState = {
    currentMapId: "village",
    entities: [],
    particles: [],
    camera: { x: 0, y: 0 },
    objects: [],
    waterTiles: new Set(),
    bridges: new Set(),
    autoHuntMode: 0, // 0: Off, 1: Normal, 2: Skill
    autoHuntTarget: null,
    autoHuntTargetSteps: 0,
    autoHuntDetourSteps: 0,
    autoHuntDetourDir: { dx: 0, dy: 0 },
    isWorldMapOpen: false,
    worldMapCamera: { x: 0, y: 0, scale: 1 },
    worldMapDrag: { active: false, lastX: 0, lastY: 0 }
};

const player = new Player('Hero', 'Warrior');
gameState.entities.push(player);

// --- Hooks Injection ---
const hooks = {
    gameState,
    addLog,
    addParticle,
    updateUI,
    updateInventoryUI: () => updateInventoryUI(showItemActionMenu),
    updateEquipmentUI: () => updateEquipmentUI(unequipItem),
    saveGame,
    switchMap,
    player
};

injectHooks(hooks);
injectUIHooks({
    ...hooks,
    toggleWorldMap,
    equipItem,
    sellItem,
    disassembleItem,
    batchAction,
    hideItemActionMenu,
    showEquippedItemActionMenu,
    unequipItem
});

// --- Functions ---
function addLog(type, txt) { 
    const log = document.getElementById('chat-log'); if (!log) return;
    const e = document.createElement('div'); e.className = `log-entry ${type}`; e.innerText = txt;
    log.prepend(e); if (log.children.length > 20) log.removeChild(log.lastChild); 
}

function addParticle(x, y, txt, col) { gameState.particles.push(new Particle(x, y, txt, col)); }

function saveGame() {
    try {
        const data = {
            level: player.level, exp: player.exp, maxExp: player.maxExp, 
            maxHp: player.maxHp, hp: player.hp,
            maxMp: player.maxMp, mp: player.mp,
            str: player.str, int: player.int, gold: player.gold, mapId: gameState.currentMapId,
            x: player.x, y: player.y, inventory: player.inventory, equipment: player.equipment,
            maxInventorySize: player.maxInventorySize, inventoryExpansionCost: player.inventoryExpansionCost,
            strEnhanceCost: player.strEnhanceCost, quickslots: player.quickslots
        };
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch(e) { console.error("Save failed:", e); }
}

function loadGame() {
    try {
        const saved = window.localStorage.getItem(SAVE_KEY);
        if (saved) {
            const data = JSON.parse(saved);
            player.level = data.level || 1; 
            player.exp = data.exp || 0; 
            player.maxExp = data.maxExp || 100;
            
            // Recalculate max stats based on level to ensure consistency
            player.maxHp = 150 + (player.level - 1) * 30;
            player.maxMp = 50 + (player.level - 1) * 10;
            
            player.hp = data.hp !== undefined ? data.hp : player.maxHp;
            player.mp = data.mp !== undefined ? data.mp : player.maxMp;
            
            player.str = data.str || 10; player.int = data.int || 10; player.gold = data.gold || 0;
            player.inventory = data.inventory || []; player.equipment = data.equipment || { weapon: null, helmet: null, armor: null, gloves: null, boots: null };
            player.maxInventorySize = data.maxInventorySize || 50;
            player.inventoryExpansionCost = data.inventoryExpansionCost || 500000;
            if (data.strEnhanceCost) player.strEnhanceCost = data.strEnhanceCost;
            if (data.quickslots) player.quickslots = data.quickslots;
            return data;
        }
    } catch(e) { console.error("Load failed:", e); }
    return null;
}

function promptQuickslot(type, value) {
    const input = prompt("등록할 퀵슬롯 번호를 입력하세요 (1~5):");
    if (!input) return;
    const num = parseInt(input);
    if (num >= 1 && num <= 5) {
        player.quickslots[num - 1] = { type, value };
        addLog('system', `${num}번 퀵슬롯에 등록되었습니다.`);
        updateUI();
        saveGame();
    } else {
        alert("1에서 5 사이의 숫자를 입력해주세요.");
    }
}
window.promptQuickslot = promptQuickslot;

function useQuickSlot(index) {
    const qs = player.quickslots[index];
    if (!qs) return;
    if (qs.type === 'skill') {
        player.useSkill(qs.value);
    } else if (qs.type === 'item') {
        const itemIdx = player.inventory.findIndex(it => it.name === qs.value && it.type === 'consumable');
        if (itemIdx !== -1) {
            player.useConsumable(itemIdx);
        } else {
            addLog('system', `[${qs.value}] 아이템이 부족합니다.`);
        }
    }
}

function generateMapFeatures(mapId) {
    const map = WORLD_MAPS[mapId];
    gameState.objects = [];
    gameState.waterTiles.clear();
    gameState.bridges.clear();

    if (["village", "giran_town", "aden_castle", "silver_knight_town", "oren_town"].includes(mapId)) {
        let seed = mapId.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
        const seededRandom = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        for(let i=0; i<30; i++) {
            const hx = Math.floor(seededRandom() * (map.width - 4)) + 2, hy = Math.floor(seededRandom() * (map.height - 4)) + 2;
            if (map.portals.some(p => Math.abs(p.x - hx) < 5 && Math.abs(p.y - hy) < 5)) continue;
            if (gameState.objects.some(o => Math.abs(o.x - hx) < 3 && Math.abs(o.y - hy) < 3)) continue;
            gameState.objects.push({ x: hx, y: hy, type: 'House' });
        }
    }
    const density = 0.02;
    for (let i = 0; i < map.width * map.height * density; i++) {
        const rx = Math.floor(Math.random() * map.width), ry = Math.floor(Math.random() * map.height);
        if (map.portals.some(p => Math.abs(p.x - rx) < 3 && Math.abs(p.y - ry) < 3)) continue;
        if (gameState.objects.some(o => o.x === rx && o.y === ry)) continue;
        gameState.objects.push({ x: rx, y: ry, type: Math.random() > 0.3 ? 'Tree' : 'Rock' });
    }
}

function switchMap(mapId, x, y) {
    if (!WORLD_MAPS[mapId]) mapId = "village";
    const map = WORLD_MAPS[mapId];
    gameState.currentMapId = mapId; player.x = x; player.y = y;
    gameState.entities = [player];
    generateMapFeatures(mapId);
    map.monsters.forEach(mCfg => {
        for (let i = 0; i < mCfg.count; i++) {
            let rx, ry; do { rx = Math.floor(Math.random() * map.width); ry = Math.floor(Math.random() * map.height); } 
            while (gameState.objects.some(o => o.x === rx && o.y === ry) || (rx === player.x && ry === player.y));
            const enemy = new Enemy(rx, ry, mCfg.type, player);
            // 맵에서 지정한 lv가 MONSTER_INFO의 lv보다 높으면 적용 (강화 구역)
            if (mCfg.lv && mCfg.lv > enemy.lv) {
                const ratio = mCfg.lv / enemy.lv;
                enemy.lv = mCfg.lv;
                enemy.maxHp = Math.floor(enemy.maxHp * ratio);
                enemy.hp = enemy.maxHp;
                enemy.expValue = Math.floor(enemy.expValue * ratio);
            }
            gameState.entities.push(enemy);
        }
    });
    updateUI();
    const mapNameEl = document.getElementById('map-name'); if (mapNameEl) mapNameEl.innerText = map.name;
    const monsterInfoEl = document.getElementById('monster-info');
    if (monsterInfoEl) monsterInfoEl.innerText = map.monsters.length > 0 ? map.monsters.map(m => `${m.type}(Lv.${m.lv})`).join(', ') : "안전 지역";
    addLog('system', `[${map.name}] 입장`);
}

function toggleWorldMap() {
    const overlay = document.getElementById('world-map-overlay');
    if (!overlay) return;
    gameState.isWorldMapOpen = !gameState.isWorldMapOpen;
    overlay.style.display = gameState.isWorldMapOpen ? 'block' : 'none';
    if (gameState.isWorldMapOpen) {
        const curPos = WORLD_MAP_COORDS[gameState.currentMapId] || {x: 0, y: 0};
        gameState.worldMapCamera.x = curPos.x * 140; gameState.worldMapCamera.y = curPos.y * 140;
        drawWorldMap();
    }
}

// --- UI Interaction Functions ---
let selectedItemIndex = -1;
function showItemActionMenu(e, index) {
    const menu = document.getElementById('item-action-menu');
    const eqArea = document.getElementById('equipped-item-info');
    const selArea = document.getElementById('selected-item-info');
    const eqName = document.getElementById('equipped-item-name'), eqStats = document.getElementById('equipped-item-stats');
    const selName = document.getElementById('selected-item-name'), selStats = document.getElementById('selected-item-stats');
    const selTag = document.getElementById('selected-item-tag');

    if (!menu || !selName || !selStats) return;
    selectedItemIndex = index; selectedEquipSlot = null; // 인벤토리 선택 시 장착 슬롯 선택 해제
    const item = player.inventory[index]; if (!item) return;

    // --- Reset ---
    eqArea.style.display = 'none';
    selTag.innerText = '[선택됨]';
    const enhTxt = item.enhanceLv > 0 ? ` +${item.enhanceLv}` : '';
    selName.innerText = `[${item.grade}] ${item.name}${enhTxt}${item.count > 1 ? ` x${item.count}` : ''}`;
    
    // 등급 색상 적용
    const gradeColors = { '중급': '#3498db', '하급': '#ffffff', '최하급': '#95a5a6' };
    selName.style.color = gradeColors[item.grade] || '#fff';

    // --- Logic ---
    if (item.type === 'material') {
        selStats.innerText = `분류: 재료\n수량: ${item.count}개`;
        document.getElementById('menu-use-btn').style.display = 'none';
        document.getElementById('menu-equip-btn').style.display = 'none';
        document.getElementById('menu-disassemble-btn').style.display = 'none';
        document.getElementById('menu-quick-btn').style.display = 'none';
        menu.style.width = '180px';
    } else if (item.type === 'consumable') {
        selStats.innerText = `분류: 소모품\n효과: HP ${(item.effect * 100)}% 회복\n쿨타임: ${item.cooldown / 1000}초`;
        document.getElementById('menu-use-btn').style.display = 'block';
        document.getElementById('menu-equip-btn').style.display = 'none';
        document.getElementById('menu-disassemble-btn').style.display = 'none';
        document.getElementById('menu-quick-btn').style.display = 'block';
        menu.style.width = '180px';
    } else {
        // 장비 아이템 비교 로직
        menu.style.width = '320px';
        const type = item.type;
        const equipped = player.equipment[type];
        const statName = type === 'weapon' ? '공격력' : '보너스체력';

        // 1. 착용 중인 아이템 정보 표시 (왼쪽)
        if (equipped) {
            eqArea.style.display = 'block';
            eqName.innerText = `[${equipped.grade}] ${equipped.name}`;
            eqName.style.color = gradeColors[equipped.grade] || '#fff';
            eqStats.innerText = `${statName}: +${equipped.stat}\n(필요: ${equipped.reqLv}Lv)`;
        }

        // 2. 선택한 아이템 정보 표시 (오른쪽)
        let diffTxt = '';
        if (equipped) {
            const diff = item.stat - equipped.stat;
            if (diff > 0) diffTxt = ` <span style="color:#2ecc71;">(▲${diff})</span>`;
            else if (diff < 0) diffTxt = ` <span style="color:#e74c3c;">(▼${Math.abs(diff)})</span>`;
        }
        
        selStats.innerHTML = `${statName}: +${item.stat}${diffTxt}<br>(필요: ${item.reqLv}Lv)`;
        
        document.getElementById('menu-use-btn').style.display = 'none';
        document.getElementById('menu-equip-btn').style.display = 'block';
        document.getElementById('menu-disassemble-btn').style.display = 'block';
        document.getElementById('menu-quick-btn').style.display = 'none';
    }

    const rect = e.target.getBoundingClientRect();
    menu.style.display = 'block';
    
    // 강화 버튼 표시 제어
    const enhanceBtn = document.getElementById('menu-enhance-btn');
    if (enhanceBtn) {
        if (item.type !== 'material' && item.type !== 'consumable') {
            enhanceBtn.style.display = 'block';
            enhanceBtn.onclick = () => enhanceItem();
        } else {
            enhanceBtn.style.display = 'none';
        }
    }

    let left = rect.left - (parseInt(menu.style.width) + 10);
    if (left < 0) left = rect.right + 10;
    menu.style.left = `${left}px`;
    menu.style.top = `${rect.top}px`;
}

function hideItemActionMenu() { const menu = document.getElementById('item-action-menu'); if (menu) menu.style.display = 'none'; selectedItemIndex = -1; }

let selectedEquipSlot = null;
function showEquippedItemActionMenu(e, type) {
    const menu = document.getElementById('item-action-menu');
    const eqArea = document.getElementById('equipped-item-info');
    const selArea = document.getElementById('selected-item-info');
    const selName = document.getElementById('selected-item-name'), selStats = document.getElementById('selected-item-stats');
    const selTag = document.getElementById('selected-item-tag');

    if (!menu || !selName || !selStats) return;
    const item = player.equipment[type]; if (!item) return;
    selectedEquipSlot = type; selectedItemIndex = -1; // 장착창 선택 시 인벤토리 선택 해제

    // --- Reset & Setup ---
    eqArea.style.display = 'none'; // 비교 대상 없으므로 끔
    selArea.style.display = 'block';
    selTag.innerText = '[장착 중]';
    const enhTxt = item.enhanceLv > 0 ? ` +${item.enhanceLv}` : '';
    selName.innerText = `[${item.grade}] ${item.name}${enhTxt}`;
    
    const gradeColors = { '중급': '#3498db', '하급': '#ffffff', '최하급': '#95a5a6' };
    selName.style.color = gradeColors[item.grade] || '#fff';

    const statName = type === 'weapon' ? '공격력' : '보너스체력';
    selStats.innerHTML = `${statName}: +${item.stat}<br>(필요: ${item.reqLv}Lv)`;

    // 버튼 제어
    document.getElementById('menu-use-btn').style.display = 'none';
    document.getElementById('menu-equip-btn').style.display = 'none';
    document.getElementById('menu-sell-btn').style.display = 'none';
    document.getElementById('menu-disassemble-btn').style.display = 'none';
    document.getElementById('menu-quick-btn').style.display = 'none';
    
    // 강화 버튼 제어
    const enhanceBtn = document.getElementById('menu-enhance-btn');
    if (enhanceBtn) {
        enhanceBtn.style.display = 'block';
        enhanceBtn.onclick = () => enhanceItem();
    }
    
    // 해제 버튼 동적 추가 또는 기존 버튼 활용
    let unequipBtn = document.getElementById('menu-unequip-btn');
    if (!unequipBtn) {
        unequipBtn = document.createElement('div');
        unequipBtn.id = 'menu-unequip-btn';
        unequipBtn.className = 'action-menu-item';
        unequipBtn.innerText = '해제';
        unequipBtn.onclick = () => {
            if (selectedEquipSlot) unequipItem(selectedEquipSlot);
            hideItemActionMenu();
        };
        menu.insertBefore(unequipBtn, document.getElementById('menu-quick-btn'));
    }
    unequipBtn.style.display = 'block';

    menu.style.width = '180px';
    const rect = e.target.getBoundingClientRect();
    menu.style.display = 'block';
    let left = rect.left + rect.width + 10;
    if (left + 180 > window.innerWidth) left = rect.left - 190;
    menu.style.left = `${left}px`;
    menu.style.top = `${rect.top}px`;
}

function useItem() {
    if (selectedItemIndex === -1) return;
    if (player.useConsumable(selectedItemIndex)) {
        hideItemActionMenu();
    }
}

function equipItem() {
    if (selectedItemIndex === -1) return; const item = player.inventory[selectedItemIndex]; if (!item) return;
    if (player.level < item.reqLv) { addLog('system', `레벨 부족 (필요: ${item.reqLv})`); return; }
    const type = item.type; const oldItem = player.equipment[type];
    player.equipment[type] = item; player.inventory.splice(selectedItemIndex, 1);
    if (oldItem) player.inventory.push(oldItem);
    addLog('system', `${item.name} 장착`); hideItemActionMenu();
    updateInventoryUI(showItemActionMenu); updateEquipmentUI(unequipItem); updateUI(); saveGame();
}

function unequipItem(type) {
    const item = player.equipment[type]; if (!item) return;
    if (player.inventory.length >= player.maxInventorySize) { addLog('system', '인벤토리 가득 참'); return; }
    player.inventory.push(item); player.equipment[type] = null;
    addLog('system', `${item.name} 해제`);
    updateInventoryUI(showItemActionMenu); updateEquipmentUI(unequipItem); updateUI(); saveGame();
}

function sellItem() {
    if (selectedItemIndex === -1) return; const item = player.inventory[selectedItemIndex]; if (!item) return;
    let basePrice = item.type === 'material' ? 100 : (item.stat * 10 + item.reqLv * 100);
    const totalPrice = Math.floor(basePrice * (item.count || 1));
    player.gainGold(totalPrice); addLog('system', `${item.name} 판매: ${totalPrice.toLocaleString()}원`);
    player.inventory.splice(selectedItemIndex, 1); hideItemActionMenu();
    updateInventoryUI(showItemActionMenu); saveGame();
}

function disassembleItem() {
    if (selectedItemIndex === -1) return; const item = player.inventory[selectedItemIndex]; if (!item || item.type === 'material') return;
    const materialName = item.type === 'weapon' ? "무기가루" : "방어구가루";
    const template = ITEM_DB.material.find(m => m.name === materialName);
    if (template) {
        const grades = ["최하급", "하급", "중급"];
        const gIdx = Math.max(0, grades.indexOf(item.grade));
        let amount = gIdx + 1;
        if (gIdx > 0) amount = Math.floor(amount * Math.pow(1.5, Math.floor(item.reqLv / 50)));
        
        player.addItem({ ...template, count: amount });
        addLog('system', `${item.name} 분해: ${materialName} ${amount}개`);
    }
    player.inventory.splice(selectedItemIndex, 1); hideItemActionMenu();
    updateInventoryUI(showItemActionMenu); saveGame();
}

function enhanceItem() {
    let item, isEquipped = false;
    if (selectedItemIndex !== -1) {
        item = player.inventory[selectedItemIndex];
    } else if (selectedEquipSlot) {
        item = player.equipment[selectedEquipSlot];
        isEquipped = true;
    }
    
    if (!item || item.type === 'material' || item.type === 'consumable') return;
    
    if ((item.enhanceLv || 0) >= 10) {
        addLog('system', '이미 최대 강화(+10) 상태입니다.');
        return;
    }

    const currentLv = item.enhanceLv || 0;
    const nextLv = currentLv + 1;
    const stoneName = item.type === 'weapon' ? "무기강화석" : "방어구강화석";
    
    const grades = ["최하급", "하급", "중급"];
    const stoneRequired = grades.indexOf(item.grade) + 1;
    
    const stoneCount = player.inventory
        .filter(it => it.name === stoneName)
        .reduce((sum, it) => sum + (it.count || 1), 0);

    if (stoneCount < stoneRequired) {
        addLog('system', `강화석 부족! (${stoneName} ${stoneCount}/${stoneRequired})`);
        return;
    }

    if (!confirm(`${item.name}을(를) +${nextLv}강으로 강화하시겠습니까?\n(소모: ${stoneName} ${stoneRequired}개)`)) return;

    // 강화석 소모
    let toRemove = stoneRequired;
    for (let i = player.inventory.length - 1; i >= 0; i--) {
        const it = player.inventory[i];
        if (it.name === stoneName) {
            const take = Math.min(it.count || 1, toRemove);
            if ((it.count || 1) > take) it.count -= take;
            else player.inventory.splice(i, 1);
            toRemove -= take;
            if (toRemove <= 0) break;
        }
    }

    // 성공 확률 계산
    const rates = [1, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2]; // 0->1 ~ 9->10
    const success = Math.random() < rates[currentLv];

    if (success) {
        item.enhanceLv = nextLv;
        // 스탯 상승: 기본 스탯의 10% (최소 1)
        const baseStat = item.baseStat || item.stat;
        if (!item.baseStat) item.baseStat = baseStat;
        item.stat = Math.floor(baseStat * (1 + nextLv * 0.1));
        
        addLog('system', `✨ 강화 성공! ${item.name} +${nextLv} 획득!`);
        addParticle(player.x * TILE_SIZE, player.y * TILE_SIZE, "Success!", "#f1c40f");
    } else {
        addLog('system', `💀 강화 실패... (${item.name} +${currentLv} 유지)`);
        addParticle(player.x * TILE_SIZE, player.y * TILE_SIZE, "Failed...", "#e74c3c");
    }

    hideItemActionMenu();
    updateInventoryUI(showItemActionMenu);
    updateEquipmentUI(unequipItem);
    updateUI();
    saveGame();
}

function buyPotion(index) {
    const prices = [100, 10000, 10000000];
    const price = prices[index];
    const itemTemplate = ITEM_DB.consumable[index];
    if (!itemTemplate) return;

    if (player.gold < price) {
        addLog('system', `골드가 부족합니다! (필요: ${price.toLocaleString()}원)`);
        return;
    }

    if (player.inventory.length >= player.maxInventorySize) {
        addLog('system', '인벤토리가 가득 찼습니다!');
        return;
    }

    player.gold -= price;
    player.addItem({ ...itemTemplate });
    addLog('system', `${itemTemplate.name} 구매 완료! (-${price.toLocaleString()}원)`);
    updateUI();
    saveGame();
}
window.buyPotion = buyPotion;

function craftItem(type) {
    const countInput = document.getElementById(`craft-count-${type}`);
    const count = parseInt(countInput.value) || 1;
    if (count <= 0) return;

    const materialName = type === 'weapon' ? "무기가루" : "방어구가루";
    const resultName = type === 'weapon' ? "무기강화석" : "방어구강화석";
    const requiredPerItem = 10;
    const totalRequired = requiredPerItem * count;

    const materialCount = player.inventory
        .filter(it => it.name === materialName)
        .reduce((sum, it) => sum + (it.count || 1), 0);

    if (materialCount < totalRequired) {
        addLog('system', `재료가 부족합니다! (${materialName} ${materialCount}/${totalRequired})`);
        return;
    }

    if (!confirm(`${resultName} ${count}개를 제작하시겠습니까?\n(소모 재료: ${materialName} ${totalRequired}개)`)) return;

    // 재료 소모
    let toRemove = totalRequired;
    for (let i = player.inventory.length - 1; i >= 0; i--) {
        const item = player.inventory[i];
        if (item.name === materialName) {
            const take = Math.min(item.count || 1, toRemove);
            if (item.count > take) item.count -= take;
            else player.inventory.splice(i, 1);
            toRemove -= take;
            if (toRemove <= 0) break;
        }
    }

    // 결과물 지급
    const template = ITEM_DB.material.find(m => m.name === resultName);
    player.addItem({ ...template, count: count });
    
    addLog('system', `${resultName} ${count}개 제작 완료!`);
    updateInventoryUI(showItemActionMenu);
    saveGame();
}
window.craftItem = craftItem;

function batchAction(action) {
    const checkBoxes = document.querySelectorAll('.batch-grade-check');
    const selectedGrades = Array.from(checkBoxes).filter(cb => cb.checked).map(cb => cb.value);

    if (selectedGrades.length === 0) {
        addLog('system', '선택된 등급이 없습니다.');
        return;
    }

    const items = player.inventory.filter(item => 
        selectedGrades.includes(item.grade) && item.type !== 'material' && item.type !== 'consumable'
    );

    if (items.length === 0) {
        addLog('system', `선택한 등급(${selectedGrades.join(',')})의 처리할 아이템이 없습니다.`);
        return;
    }

    if (!confirm(`선택한 등급(${selectedGrades.join(',')}) 아이템 ${items.length}개를 일괄 ${action === 'sell' ? '판매' : '분해'}하시겠습니까?`)) return;
    
    let gold = 0; let mats = { "무기가루": 0, "방어구가루": 0 };
    for (let i = player.inventory.length - 1; i >= 0; i--) {
        const item = player.inventory[i];
        if (selectedGrades.includes(item.grade) && item.type !== 'material' && item.type !== 'consumable') {
            if (action === 'sell') {
                gold += Math.floor((item.stat * 10 + item.reqLv * 100) * (item.count || 1));
            } else {
                const name = item.type === 'weapon' ? "무기가루" : "방어구가루";
                const grades = ["최하급", "하급", "중급"];
                const gIdx = Math.max(0, grades.indexOf(item.grade));
                let amount = gIdx + 1;
                if (gIdx > 0) amount = Math.floor(amount * Math.pow(1.5, Math.floor(item.reqLv / 50)));
                mats[name] += amount;
            }
            player.inventory.splice(i, 1);
        }
    }
    
    if (action === 'sell') {
        player.gainGold(gold);
        addLog('system', `${selectedGrades.join(',')} 등급 아이템 일괄 판매 완료 (+${gold.toLocaleString()}원)`);
    } else {
        Object.entries(mats).forEach(([n, c]) => { 
            if (c > 0) player.addItem({ ...ITEM_DB.material.find(m => m.name === n), count: c }); 
        });
        addLog('system', `${selectedGrades.join(',')} 등급 아이템 일괄 분해 완료`);
    }
    updateInventoryUI(showItemActionMenu); saveGame();
}
window.batchAction = batchAction;

// --- Game Loop ---
function update() {
    player.regenerate();
    if (gameState.autoHuntMode > 0) handleAutoHunt();
    else {
        if (keys['ArrowUp']) player.tryMove(0, -1, lastMoveTime) && (lastMoveTime = Date.now());
        else if (keys['ArrowDown']) player.tryMove(0, 1, lastMoveTime) && (lastMoveTime = Date.now());
        if (keys['ArrowLeft']) player.tryMove(-1, 0, lastMoveTime) && (lastMoveTime = Date.now());
        else if (keys['ArrowRight']) player.tryMove(1, 0, lastMoveTime) && (lastMoveTime = Date.now());
        if (keys[' '] || keys['Space']) player.attack(lastAttackTime) && (lastAttackTime = Date.now());
        if (keys['z'] || keys['KeyZ']) player.useSkill('z');
        if (keys['x'] || keys['KeyX']) player.useSkill('x');
        if (keys['c'] || keys['KeyC']) player.useSkill('c');
        if (keys['v'] || keys['KeyV']) player.useSkill('v');
    }
    gameState.entities.forEach(e => { if (e instanceof Enemy) e.update(); });
    gameState.particles = gameState.particles.filter(p => { p.update(); return p.life > 0; });
    gameState.camera.x = player.x * TILE_SIZE; gameState.camera.y = player.y * TILE_SIZE;
}

function handleAutoHunt() {
    const now = Date.now();
    const canMove = now - lastMoveTime >= MOVEMENT_COOLDOWN;
    const canAttack = now - lastAttackTime >= ATTACK_COOLDOWN;

    // 타겟 유효성 검사 (죽었거나 사라졌거나 너무 오래 쫓았으면 타겟 초기화)
    if (gameState.autoHuntTarget && (gameState.autoHuntTarget.isDead || !gameState.entities.includes(gameState.autoHuntTarget) || gameState.autoHuntTargetSteps > 10)) {
        gameState.autoHuntTarget = null;
        gameState.autoHuntTargetSteps = 0;
    }

    let target = gameState.autoHuntTarget;
    if (!target) {
        let minDist = Infinity;
        gameState.entities.forEach(e => { 
            if (e instanceof Enemy && !e.isDead) { 
                const d = Math.abs(player.x - e.x) + Math.abs(player.y - e.y); 
                if (d < minDist) { minDist = d; target = e; } 
            } 
        });
        gameState.autoHuntTarget = target;
        gameState.autoHuntTargetSteps = 0;
    }
    
    if (!target) { 
        if (canMove && Math.random() < 0.01) {
            player.tryMove(Math.floor(Math.random()*3)-1, Math.floor(Math.random()*3)-1, lastMoveTime) && (lastMoveTime = now); 
        }
        return; 
    }
    
    const dist = Math.abs(player.x - target.x) + Math.abs(player.y - target.y);

    if (dist <= 1) { 
        if (canAttack) {
            const dx = target.x - player.x;
            const dy = target.y - player.y;
            if (dx === 1) player.direction = 'right';
            else if (dx === -1) player.direction = 'left';
            else if (dy === 1) player.direction = 'down';
            else if (dy === -1) player.direction = 'up';

            player.attack(lastAttackTime) && (lastAttackTime = now); 
            if (gameState.autoHuntMode === 2) {
                const skillKeys = ['z', 'x', 'c'];
                const randomSkill = skillKeys[Math.floor(Math.random() * skillKeys.length)];
                if (Math.random() < 0.15) player.useSkill(randomSkill);
            }
        }
        return;
    }

    if (!canMove) return;

    if (gameState.autoHuntDetourSteps > 0) {
        if (player.tryMove(gameState.autoHuntDetourDir.dx, gameState.autoHuntDetourDir.dy, lastMoveTime)) {
            lastMoveTime = now;
            gameState.autoHuntDetourSteps--;
        } else {
            gameState.autoHuntDetourSteps = 0;
        }
        return;
    }

    const dx = target.x > player.x ? 1 : (target.x < player.x ? -1 : 0);
    const dy = target.y > player.y ? 1 : (target.y < player.y ? -1 : 0);
    
    // 대각선 이동 시도 우선, 실패 시 축 이동
    let moved = false;
    if (dx !== 0 || dy !== 0) {
        if (player.tryMove(dx, dy, lastMoveTime)) {
            lastMoveTime = now;
            moved = true;
            gameState.autoHuntTargetSteps++;
        } else if (dx !== 0 && player.tryMove(dx, 0, lastMoveTime)) {
            lastMoveTime = now;
            moved = true;
            gameState.autoHuntTargetSteps++;
        } else if (dy !== 0 && player.tryMove(0, dy, lastMoveTime)) {
            lastMoveTime = now;
            moved = true;
            gameState.autoHuntTargetSteps++;
        }
    }
    
    if (!moved && (dx !== 0 || dy !== 0)) {
        if (dx !== 0 && dy === 0) {
            gameState.autoHuntDetourDir = { dx: 0, dy: Math.random() > 0.5 ? 1 : -1 };
        } else if (dy !== 0 && dx === 0) {
            gameState.autoHuntDetourDir = { dx: Math.random() > 0.5 ? 1 : -1, dy: 0 };
        } else {
            // 대각선으로 막혔을 때 한쪽 축으로 회피
            gameState.autoHuntDetourDir = Math.random() > 0.5 ? { dx: dx, dy: 0 } : { dx: 0, dy: dy };
        }
        gameState.autoHuntDetourSteps = Math.floor(Math.random() * 2) + 2; 
    }
}

function draw() {
    const map = WORLD_MAPS[gameState.currentMapId]; if (!map) return;
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cx = gameState.camera.x, cy = gameState.camera.y;
    const startX = (canvas.width / 2) - (TILE_SIZE / 2) - cx, startY = (canvas.height / 2) - (TILE_SIZE / 2) - cy;
    const viewWidth = Math.ceil(canvas.width / TILE_SIZE) + 2, viewHeight = Math.ceil(canvas.height / TILE_SIZE) + 2;
    const viewX = Math.floor(player.x - viewWidth / 2), viewY = Math.floor(player.y - viewHeight / 2);

    for (let y = viewY; y < viewY + viewHeight; y++) {
        for (let x = viewX; x < viewX + viewWidth; x++) {
            if (x < 0 || x >= map.width || y < 0 || y >= map.height) continue;
            const rx = startX + x * TILE_SIZE, ry = startY + y * TILE_SIZE;
            if (gameState.bridges.has(`${x},${y}`)) drawPixelArt(ctx, rx, ry, 'Bridge', 'down', playerImageLoaded, playerImage, monsterImages);
            else if (gameState.waterTiles.has(`${x},${y}`)) { ctx.fillStyle = "#3498db"; ctx.fillRect(rx, ry, TILE_SIZE, TILE_SIZE); }
            else { ctx.fillStyle = map.groundColor; ctx.fillRect(rx, ry, TILE_SIZE, TILE_SIZE); }
        }
    }
    // 포탈 그리기
    map.portals.forEach(p => {
        if (p.x >= viewX && p.x < viewX + viewWidth && p.y >= viewY && p.y < viewY + viewHeight) {
            ctx.fillStyle = 'rgba(52, 152, 219, 0.6)'; ctx.fillRect(startX + p.x * TILE_SIZE, startY + p.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
    });

    const renderList = [];
    gameState.objects.forEach(o => { if (o.x >= viewX && o.x < viewX + viewWidth && o.y >= viewY && o.y < viewY + viewHeight) renderList.push(o); });
    gameState.entities.forEach(e => { if (!e.isDead && e.x >= viewX && e.x < viewX + viewWidth && e.y >= viewY && e.y < viewY + viewHeight) renderList.push(e); });
    renderList.sort((a, b) => a.y - b.y).forEach(item => {
        if (item.render) item.render(ctx, cx, cy, (ctx, rx, ry, type, dir) => drawPixelArt(ctx, rx, ry, type, dir, playerImageLoaded, playerImage, monsterImages));
        else drawPixelArt(ctx, startX + item.x * TILE_SIZE, startY + item.y * TILE_SIZE, item.type, 'down', playerImageLoaded, playerImage, monsterImages);
    });
    gameState.particles.forEach(p => p.render(ctx, cx, cy));
}

function loop() { update(); draw(); if (window.updateQuickSlotUI) window.updateQuickSlotUI(); requestAnimationFrame(loop); }

// ... (omitted events)

document.getElementById('menu-quick-btn')?.addEventListener('click', () => {
    if (selectedItemIndex === -1) return;
    const item = player.inventory[selectedItemIndex];
    if (item && item.type === 'consumable') {
        promptQuickslot('item', item.name);
        hideItemActionMenu();
    }
});

// window.addEventListener('keydown' 업데이트 부분)
window.addEventListener('keydown', e => { 
    keys[e.key] = true; keys[e.code] = true; 
    if (e.key >= '1' && e.key <= '5') useQuickSlot(parseInt(e.key) - 1);
});
window.addEventListener('keyup', e => { keys[e.key] = false; keys[e.code] = false; });
window.addEventListener('resize', () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; });
canvas.width = window.innerWidth; canvas.height = window.innerHeight;

document.getElementById('manual-save-btn')?.addEventListener('click', () => { saveGame(); addLog('system', '저장 완료'); });
document.getElementById('auto-hunt-btn')?.addEventListener('click', e => {
    gameState.autoHuntMode = (gameState.autoHuntMode + 1) % 3;
    const modeLabels = ["자동", "자동(일반)", "자동(스킬)"];
    const modeLogs = ["자동사냥 중단", "자동사냥 시작 (일반 공격만)", "자동사냥 시작 (일반+스킬)"];
    e.target.innerText = modeLabels[gameState.autoHuntMode];
    e.target.classList.toggle('active', gameState.autoHuntMode > 0);
    addLog('system', modeLogs[gameState.autoHuntMode]);
});
document.getElementById('inventory-toggle-btn')?.addEventListener('click', () => {
    const inv = document.getElementById('inventory-window'); if (!inv) return;
    inv.style.display = inv.style.display === 'none' ? 'flex' : 'none';
    if (inv.style.display === 'flex') { updateInventoryUI(showItemActionMenu); updateEquipmentUI(unequipItem); } else hideItemActionMenu();
});
document.getElementById('close-inventory-btn')?.addEventListener('click', () => { document.getElementById('inventory-window').style.display = 'none'; hideItemActionMenu(); });
document.getElementById('world-map-btn')?.addEventListener('click', toggleWorldMap);
document.getElementById('close-world-map')?.addEventListener('click', toggleWorldMap);

// Main Menu Events
document.getElementById('main-menu-btn')?.addEventListener('click', () => {
    const menu = document.getElementById('main-menu-window');
    menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
});
document.getElementById('close-main-menu-btn')?.addEventListener('click', () => {
    document.getElementById('main-menu-window').style.display = 'none';
});
document.getElementById('menu-char-info-btn')?.addEventListener('click', () => {
    const charWin = document.getElementById('character-window');
    charWin.style.display = charWin.style.display === 'none' ? 'block' : 'none';
    document.getElementById('main-menu-window').style.display = 'none';
});
document.getElementById('menu-inventory-btn')?.addEventListener('click', () => {
    const inv = document.getElementById('inventory-window');
    inv.style.display = inv.style.display === 'none' ? 'flex' : 'none';
    if (inv.style.display === 'flex') { updateInventoryUI(showItemActionMenu); updateEquipmentUI(unequipItem); } else hideItemActionMenu();
    document.getElementById('main-menu-window').style.display = 'none';
});
document.getElementById('menu-craft-btn')?.addEventListener('click', () => {
    document.getElementById('craft-window').style.display = 'block';
    document.getElementById('main-menu-window').style.display = 'none';
});
document.getElementById('close-craft-btn')?.addEventListener('click', () => {
    document.getElementById('craft-window').style.display = 'none';
});
document.getElementById('menu-shop-btn')?.addEventListener('click', () => {
    const shop = document.getElementById('shop-window');
    shop.style.display = 'block';
    document.getElementById('main-menu-window').style.display = 'none';
});
document.getElementById('close-shop-btn')?.addEventListener('click', () => {
    document.getElementById('shop-window').style.display = 'none';
});
document.getElementById('menu-world-map-btn')?.addEventListener('click', () => {
    toggleWorldMap();
    document.getElementById('main-menu-window').style.display = 'none';
});
document.getElementById('menu-skills-btn')?.addEventListener('click', () => {
    const skillWin = document.getElementById('skills-window');
    skillWin.style.display = 'block';
    updateSkillsUI();
    document.getElementById('main-menu-window').style.display = 'none';
});
document.getElementById('close-skills-btn')?.addEventListener('click', () => {
    document.getElementById('skills-window').style.display = 'none';
});
document.getElementById('expand-inventory-btn')?.addEventListener('click', () => player.expandInventory());
document.getElementById('enhance-str-btn')?.addEventListener('click', () => player.enhanceStrength());
document.getElementById('menu-use-btn')?.addEventListener('click', useItem);
document.getElementById('menu-equip-btn')?.addEventListener('click', equipItem);
document.getElementById('menu-sell-btn')?.addEventListener('click', sellItem);
document.getElementById('menu-disassemble-btn')?.addEventListener('click', disassembleItem);
document.getElementById('menu-cancel-btn')?.addEventListener('click', hideItemActionMenu);

// --- World Map Interaction ---
const wmCanvas = document.getElementById('worldMapCanvas');
let wmStartX = 0, wmStartY = 0;

wmCanvas?.addEventListener('mousedown', e => {
    gameState.worldMapDrag.active = true;
    gameState.worldMapDrag.lastX = e.clientX;
    gameState.worldMapDrag.lastY = e.clientY;
    wmStartX = e.clientX;
    wmStartY = e.clientY;
});

window.addEventListener('mousemove', e => {
    if (!gameState.worldMapDrag.active || !gameState.isWorldMapOpen) return;
    const dx = (e.clientX - gameState.worldMapDrag.lastX) / gameState.worldMapCamera.scale;
    const dy = (e.clientY - gameState.worldMapDrag.lastY) / gameState.worldMapCamera.scale;
    gameState.worldMapCamera.x -= dx;
    gameState.worldMapCamera.y -= dy;
    gameState.worldMapDrag.lastX = e.clientX;
    gameState.worldMapDrag.lastY = e.clientY;
    drawWorldMap();
});

window.addEventListener('mouseup', e => {
    if (!gameState.worldMapDrag.active) return;
    gameState.worldMapDrag.active = false;
    const moveDist = Math.sqrt(Math.pow(e.clientX - wmStartX, 2) + Math.pow(e.clientY - wmStartY, 2));
    if (moveDist < 5) {
        handleWorldMapClick(e);
    }
});

wmCanvas?.addEventListener('wheel', e => {
    if (!gameState.isWorldMapOpen) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    gameState.worldMapCamera.scale = Math.max(0.2, Math.min(3, gameState.worldMapCamera.scale * delta));
    drawWorldMap();
}, { passive: false });

// Mobile D-pad and Action Buttons
document.querySelectorAll('.dpad-btn').forEach(btn => {
    btn.addEventListener('touchstart', e => { e.preventDefault(); keys[btn.dataset.key] = true; });
    btn.addEventListener('touchend', e => { e.preventDefault(); keys[btn.dataset.key] = false; });
    btn.addEventListener('mousedown', e => { keys[btn.dataset.key] = true; });
    btn.addEventListener('mouseup', e => { keys[btn.dataset.key] = false; });
});

document.querySelectorAll('.action-btn').forEach(btn => {
    if (btn.id === 'auto-hunt-btn') return;
    const key = btn.dataset.key;
    const handleAction = (e) => {
        e.preventDefault();
        if (key === 'Space') player.attack(lastAttackTime) && (lastAttackTime = Date.now());
        else if (['z', 'x', 'c', 'v'].includes(key)) player.useSkill(key);
    };
    btn.addEventListener('touchstart', handleAction);
    btn.addEventListener('mousedown', handleAction);
});

// --- Initialization ---
const savedData = loadGame();
if (savedData) switchMap(savedData.mapId, savedData.x, savedData.y);
else switchMap("village", 50, 50);
updateUI(); updateEquipmentUI(unequipItem);
requestAnimationFrame(loop);
setInterval(saveGame, 30000);
