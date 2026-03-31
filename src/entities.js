import { TILE_SIZE, MOVEMENT_COOLDOWN, ATTACK_COOLDOWN, ITEM_DB, MONSTER_INFO, SAVE_KEY } from './constants.js';
import { WORLD_MAPS } from './maps.js';

// Global state hooks (to be injected from game.js)
let gameState, addLog, addParticle, updateUI, updateInventoryUI, updateEquipmentUI, saveGame, switchMap;

export function injectHooks(hooks) {
    gameState = hooks.gameState;
    addLog = hooks.addLog;
    addParticle = hooks.addParticle;
    updateUI = hooks.updateUI;
    updateInventoryUI = hooks.updateInventoryUI;
    updateEquipmentUI = hooks.updateEquipmentUI;
    saveGame = hooks.saveGame;
    switchMap = hooks.switchMap;
}

export class Entity {
    constructor(x, y, type) { this.x = x; this.y = y; this.type = type; this.isDead = false; this.direction = 'down'; }
    render(ctx, cx, cy, drawPixelArt) {
        const rx = (this.x * TILE_SIZE) - cx + (ctx.canvas.width / 2) - (TILE_SIZE / 2);
        const ry = (this.y * TILE_SIZE) - cy + (ctx.canvas.height / 2) - (TILE_SIZE / 2);
        drawPixelArt(ctx, rx, ry, this.type, this.direction);
    }
}

export class Player extends Entity {
    constructor(name, job) {
        super(50, 50, 'Player');
        this.name = name; this.job = job; this.level = 1; this.exp = 0; this.maxExp = 100;
        this.maxHp = 150; this.hp = this.maxHp; 
        this.maxMp = 50; this.mp = this.maxMp;
        this.hpRegen = 1; this.mpRegen = 1;
        this.str = 10; this.int = 10; 
        this.skills = {
            'z': { lastTime: 0, cooldown: 5000, mpCost: 20, mul: 2.5, txt: 'Power Strike!', col: '#f39c12' },
            'x': { lastTime: 0, cooldown: 10000, mpCost: 40, mul: 5.5, txt: 'Dragon Slash!', col: '#8e44ad' },
            'c': { lastTime: 0, cooldown: 20000, hpCost: 50, mul: 15.0, txt: 'BLOOD BURST!', col: '#c0392b' },
            'v': { lastTime: 0, cooldown: 30000, hpCost: 0, mul: 0, txt: 'LIFE SACRIFICE!', col: '#27ae60' }
        };
        this.lastRegenTime = Date.now();
        this.lastPercentRegenTime = Date.now();
        this.gold = 0;
        this.inventory = [];
        this.maxInventorySize = 50;
        this.inventoryExpansionCost = 500000;
        this.equipment = { weapon: null, helmet: null, armor: null, gloves: null, boots: null };
        this.strEnhanceCost = 300000000000000;
        this.lastPotionTime = 0;
        this.quickslots = [null, null, null, null, null];
    }
    useConsumable(index) {
        const item = this.inventory[index];
        if (!item || item.type !== 'consumable') return false;

        const now = Date.now();
        const cooldown = item.cooldown || 10000;
        if (now - this.lastPotionTime < cooldown) {
            const remaining = Math.ceil((cooldown - (now - this.lastPotionTime)) / 1000);
            addLog('system', `물약 재사용 대기 중... (${remaining}초)`);
            return false;
        }

        let bonusHp = 0;
        if (this.equipment.helmet) bonusHp += this.equipment.helmet.stat;
        if (this.equipment.armor) bonusHp += this.equipment.armor.stat;
        if (this.equipment.gloves) bonusHp += this.equipment.gloves.stat;
        if (this.equipment.boots) bonusHp += this.equipment.boots.stat;
        const currentMaxHp = this.maxHp + bonusHp;

        const healAmt = Math.floor(currentMaxHp * item.effect);
        this.hp = Math.min(currentMaxHp, this.hp + healAmt);
        this.lastPotionTime = now;

        addLog('gain', `${item.name} 사용: HP +${healAmt.toLocaleString()}`);
        addParticle(this.x, this.y, `+${healAmt}`, '#2ecc71');

        if (item.count > 1) item.count--;
        else this.inventory.splice(index, 1);

        updateUI();
        updateInventoryUI();
        saveGame();
        return true;
    }
    enhanceStrength() {
        if (this.exp < this.strEnhanceCost) {
            addLog('system', `경험치가 부족합니다! (필요: ${this.strEnhanceCost.toLocaleString()})`);
            return;
        }
        this.exp -= this.strEnhanceCost;
        this.str += 10;
        addLog('system', `힘이 10 증가했습니다! (현재: ${this.str})`);
        this.strEnhanceCost *= 2;
        updateUI();
        saveGame();
    }
    addItem(item) {
        const MAX_STACK = 999;
        let remaining = item.count || 1;
        
        // 중첩 가능한 타입(재료, 소모품)인 경우 기존 슬롯 검색
        if (item.type === 'material' || item.type === 'consumable') {
            for (let i = 0; i < this.inventory.length; i++) {
                const invItem = this.inventory[i];
                if (invItem.name === item.name && (invItem.count || 1) < MAX_STACK) {
                    const addable = MAX_STACK - (invItem.count || 1);
                    const toAdd = Math.min(addable, remaining);
                    invItem.count = (invItem.count || 1) + toAdd;
                    remaining -= toAdd;
                    if (remaining <= 0) break;
                }
            }
        }

        // 남은 수량이 있다면 새로운 슬롯 생성
        while (remaining > 0) {
            if (this.inventory.length >= this.maxInventorySize) {
                addLog('system', '인벤토리가 가득 찼습니다!');
                updateInventoryUI();
                saveGame();
                return remaining < (item.count || 1); // 일부라도 들어갔다면 true 반환
            }
            
            const isStackable = (item.type === 'material' || item.type === 'consumable');
            const toAdd = isStackable ? Math.min(MAX_STACK, remaining) : 1;
            const newItem = { ...item, count: toAdd, id: Date.now() + Math.random() };
            this.inventory.push(newItem);
            remaining -= toAdd;
            
            // 스택 불가능 아이템은 수량이 1이므로 루프 종료
            if (!isStackable) break;
        }
        
        addLog('gain', `${item.name} 획득!`);
        updateInventoryUI();
        saveGame();
        return true;
    }
    expandInventory() {
        const cost = this.inventoryExpansionCost;
        if (confirm(`인벤토리를 5칸 확장하시겠습니까?\n비용: ${cost.toLocaleString()}원`)) {
            if (this.gold >= cost) {
                this.gold -= cost;
                this.maxInventorySize += 5;
                this.inventoryExpansionCost = Math.floor(cost * 1.5);
                addLog('system', `인벤토리 확장 완료! (현재: ${this.maxInventorySize}칸)`);
                updateUI();
                updateInventoryUI();
                saveGame();
            } else {
                addLog('system', `골드가 부족합니다! (필요: ${cost.toLocaleString()}원)`);
            }
        }
    }
    tryMove(dx, dy, lastMoveTime) {
        if (gameState.isWorldMapOpen) return false;
        if (Date.now() - lastMoveTime < MOVEMENT_COOLDOWN) return false;
        
        // Update direction based on movement
        if (dx > 0) this.direction = 'right';
        else if (dx < 0) this.direction = 'left';
        else if (dy > 0) this.direction = 'down';
        else if (dy < 0) this.direction = 'up';

        const nx = this.x + dx, ny = this.y + dy;
        const map = WORLD_MAPS[gameState.currentMapId];
        const portal = map.portals.find(p => p.x === nx && p.y === ny);
        if (portal) { 
            if (portal.minLevel && this.level < portal.minLevel) {
                addLog('system', `레벨 ${portal.minLevel} 이상만 입장할 수 있습니다.`);
                return false;
            }
            switchMap(portal.target, portal.tx, portal.ty); return true; 
        }
        if (nx < 0 || nx >= map.width || ny < 0 || ny >= map.height) return false;
        
        // 물 타일 체크 (데미지)
        if (gameState.waterTiles && gameState.waterTiles.has(`${nx},${ny}`) && (!gameState.bridges || !gameState.bridges.has(`${nx},${ny}`))) {
            this.takeDamage(Math.max(1, Math.floor(this.maxHp * 0.01)), '강물');
        }

        if (gameState.objects.some(o => o.x === nx && o.y === ny)) return false;
        if (gameState.entities.some(e => e.x === nx && e.y === ny && e !== this && !e.isDead)) return false;
        this.x = nx; this.y = ny;
        return true;
    }
    takeDamage(amt, source = '몬스터') {
        if (this.hp <= 0) return;
        this.hp -= amt;
        addParticle(this.x, this.y, `-${amt}`, '#e74c3c');
        updateUI();
        if (this.hp <= 0) { this.hp = 0; this.die(source); }
    }
    die(source) {
        addLog('system', `${source}(으)로부터 치명상을 입어 사망했습니다!`);
        const lostExp = Math.floor(this.exp * 0.5);
        this.exp -= lostExp;
        addLog('system', `경험치가 50% (${lostExp}) 감소했습니다.`);
        setTimeout(() => {
            this.hp = this.maxHp; this.mp = this.maxMp;
            // 가까운 마을로 부활 (기본 village)
            switchMap("village", 50, 50);
            gameState.autoHuntMode = 0;
            updateUI(); saveGame();
        }, 1000);
    }
    attack(lastAttackTime) {
        if (gameState.isWorldMapOpen) return false;
        if (Date.now() - lastAttackTime < ATTACK_COOLDOWN) return false;
        this.performAttack(1, 'Slash!', '#fff', 'physical');
        return true;
    }
    useSkill(key) { 
        if (gameState.isWorldMapOpen) return; 
        const skill = this.skills[key];
        if (!skill) return;
        
        const now = Date.now();
        if (now - skill.lastTime < skill.cooldown) { 
            const remaining = Math.ceil((skill.cooldown - (now - skill.lastTime)) / 1000);
            addLog('system', `스킬 재사용 대기 중... (${remaining}초)`); 
            return; 
        }

        let actualHpCost = skill.hpCost;
        let actualMul = skill.mul;

        if (key === 'v') {
            actualHpCost = Math.floor(this.maxHp * 0.01);
            if (actualHpCost < 1) actualHpCost = 1;
            // Damage is proportional to consumed HP (e.g., 50x the consumed HP as a multiplier base)
            actualMul = (actualHpCost / 10) * 5; 
            if (actualMul < 5) actualMul = 5; // Minimum multiplier
        }

        if (skill.mpCost && this.mp < skill.mpCost) { addLog('system', 'MP가 부족합니다!'); return; }
        if (actualHpCost && this.hp <= actualHpCost) { addLog('system', 'HP가 부족합니다!'); return; }
        
        if (skill.mpCost) { this.mp -= skill.mpCost; addLog('system', `${skill.txt} 사용! (MP -${skill.mpCost})`); }
        if (actualHpCost) { this.takeDamage(actualHpCost, '스킬 반동'); addLog('system', `${skill.txt} 사용! (HP -${actualHpCost})`); }
        
        skill.lastTime = now; 
        this.performAttack(actualMul, skill.txt, skill.col, 'magic'); 
        updateUI();
    }
    performAttack(mul, txt, col, type = 'physical') {
        let tx = this.x, ty = this.y;
        if (this.direction === 'up') ty--; else if (this.direction === 'down') ty++; else if (this.direction === 'left') tx--; else if (this.direction === 'right') tx++;
        
        addParticle(tx, ty, txt, col);
        
        // 1. 우선순위 1: 정면 타겟 확인
        let target = gameState.entities.find(e => e instanceof Enemy && e.x === tx && e.y === ty && !e.isDead);
        
        // 2. 우선순위 2: 발밑(겹침) 확인
        if (!target) {
            target = gameState.entities.find(e => e instanceof Enemy && e.x === this.x && e.y === this.y && !e.isDead);
        }

        // 3. 우선순위 3: 인접한 모든 칸 확인 (방향이 약간 어긋나도 보정)
        if (!target) {
            target = gameState.entities.find(e => e instanceof Enemy && Math.abs(e.x - this.x) <= 1 && Math.abs(e.y - this.y) <= 1 && !e.isDead);
            if (target) {
                // 타겟을 찾았다면 해당 방향으로 고개 돌려줌
                if (target.x > this.x) this.direction = 'right';
                else if (target.x < this.x) this.direction = 'left';
                else if (target.y > this.y) this.direction = 'down';
                else if (target.y < this.y) this.direction = 'up';
            }
        }

        if (target) { 
            let baseStat = (type === 'physical') ? this.str : this.int;
            if (this.equipment.weapon) baseStat += this.equipment.weapon.stat;
            const dmg = Math.floor((baseStat * this.level + Math.random() * 5) * mul); 
            target.takeDamage(dmg); 
            addLog('damage', `${target.name}에게 ${type === 'physical' ? '물리' : '마법'} ${dmg} 데미지!`); 
        }
    }
    gainExp(amt) {
        this.exp += amt;
        addLog('gain', `경험치 ${amt} 획득`);
        
        // 만렙 이후에도 경험치는 계속 누적됨
        while (this.exp >= this.maxExp && this.level < 999) {
            this.level++;
            this.exp -= this.maxExp;
            this.maxExp = Math.floor(100 * Math.pow(this.level, 2.8));
            this.maxHp += 30; this.maxMp += 10;
            this.hpRegen += 0.5; this.mpRegen += 0.5;
            this.str += 3; this.int += 3;
            let bonusHp = 0;
            if (this.equipment.helmet) bonusHp += this.equipment.helmet.stat;
            if (this.equipment.armor) bonusHp += this.equipment.armor.stat;
            if (this.equipment.gloves) bonusHp += this.equipment.gloves.stat;
            if (this.equipment.boots) bonusHp += this.equipment.boots.stat;
            this.hp = this.maxHp + bonusHp;
            this.mp = this.maxMp;
            addLog('system', `레벨업! Lv.${this.level}`); 
            addParticle(this.x, this.y, 'LEVEL UP!', '#f1c40f');
            if (this.level >= 999) {
                addLog('system', '최고 레벨 도달!');
                // 만렙 도달 시 더 이상 루프를 돌지 않지만 남은 exp는 보존됨
                break;
            }
        }
        updateUI(); saveGame();
    }
    gainGold(amt) {
        this.gold += amt; addLog('gain', `재화 ${amt}원 획득`);
        addParticle(this.x, this.y, `+${amt}원`, '#f1c40f');
        updateUI(); saveGame();
    }
    regenerate() {
        const now = Date.now();
        let changed = false;
        let bonusHp = 0;
        if (this.equipment.helmet) bonusHp += this.equipment.helmet.stat;
        if (this.equipment.armor) bonusHp += this.equipment.armor.stat;
        if (this.equipment.gloves) bonusHp += this.equipment.gloves.stat;
        if (this.equipment.boots) bonusHp += this.equipment.boots.stat;
        const currentMaxHp = this.maxHp + bonusHp;
        if (now - this.lastRegenTime >= 3000) {
            this.hp = Math.min(currentMaxHp, this.hp + this.hpRegen);
            this.mp = Math.min(this.maxMp, this.mp + this.mpRegen);
            this.lastRegenTime = now;
            changed = true;
        }
        if (now - this.lastPercentRegenTime >= 10000) {
            const healAmt = Math.floor(currentMaxHp * 0.01);
            if (healAmt > 0) {
                this.hp = Math.min(currentMaxHp, this.hp + healAmt);
                addLog('gain', `자연 치유: HP +${healAmt}`);
                changed = true;
            }
            this.lastPercentRegenTime = now;
        }
        if (changed) updateUI();
    }
}

export class Enemy extends Entity {
    constructor(x, y, type, player) {
        super(x, y, type); this.name = type;
        const info = MONSTER_INFO[type];
        if (info) { this.maxHp = info.hp; this.expValue = info.exp; this.lv = info.lv; }
        else { this.maxHp = 20; this.expValue = 15; this.lv = 1; }
        this.hp = this.maxHp; this.lastActionTime = 0; this.actionCooldown = 1500;
        this.player = player;
    }
    render(ctx, cx, cy, drawPixelArt) {
        super.render(ctx, cx, cy, drawPixelArt);
        if (this.isDead || this.hp === this.maxHp) return; 
        const rx = (this.x * TILE_SIZE) - cx + (ctx.canvas.width / 2) - (TILE_SIZE / 2);
        const ry = (this.y * TILE_SIZE) - cy + (ctx.canvas.height / 2) - (TILE_SIZE / 2);
        const barWidth = 40; const barHeight = 4;
        const bx = rx + (TILE_SIZE - barWidth) / 2; const by = ry - 10;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'; ctx.fillRect(bx, by, barWidth, barHeight);
        const hpPercent = Math.max(0, this.hp / this.maxHp);
        ctx.fillStyle = hpPercent > 0.5 ? '#2ecc71' : (hpPercent > 0.2 ? '#f1c40f' : '#e74c3c');
        ctx.fillRect(bx, by, barWidth * hpPercent, barHeight);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(bx, by, barWidth, barHeight);
    }
    update() {
        if (this.isDead || Date.now() - this.lastActionTime < this.actionCooldown) return;
        const dist = Math.abs(this.player.x - this.x) + Math.abs(this.player.y - this.y);
        if (dist === 1) {
            const dmg = Math.floor(this.lv * 2 + Math.random() * 5);
            this.player.takeDamage(dmg, this.name);
            this.lastActionTime = Date.now();
            return;
        }
        let dx = 0, dy = 0;
        if (dist < 5) { if (this.player.x > this.x) dx = 1; else if (this.player.x < this.x) dx = -1; else if (this.player.y > this.y) dy = 1; else if (this.player.y < this.y) dy = -1; }
        else { const move = Math.floor(Math.random() * 6); if (move === 0) dx = 1; if (move === 1) dx = -1; if (move === 2) dy = 1; if (move === 3) dy = -1; }
        const nx = this.x + dx, ny = this.y + dy;
        const map = WORLD_MAPS[gameState.currentMapId];
        if (nx >= 0 && nx < map.width && ny >= 0 && ny < map.height && !gameState.objects.some(o => o.x === nx && o.y === ny) && !gameState.entities.find(e => e.x === nx && e.y === ny && !e.isDead)) {
            this.x = nx; this.y = ny; if (dx === 1) this.direction = 'right'; else if (dx === -1) this.direction = 'left'; if (dy === 1) this.direction = 'down'; else if (dy === -1) this.direction = 'up';
        }
        this.lastActionTime = Date.now();
    }
    takeDamage(amt) { this.hp -= amt; addParticle(this.x, this.y, `-${amt}`, '#e74c3c'); if (this.hp <= 0) this.die(); }
    die() {
        this.isDead = true; addLog('system', `${this.name} 처치!`); 
        this.player.gainExp(this.expValue);
        const droppedGold = Math.floor(Math.random() * (this.lv ** 2 * 7)) + (this.lv ** 2 * 3);
        this.player.gainGold(droppedGold);
        const dropRoll = Math.random() * 100;
        let grade = null;
        if (dropRoll < 0.15) grade = "중급";
        else if (dropRoll < 1.5) grade = "하급";
        else if (dropRoll < 10) grade = "최하급";

        if (grade) {
            const types = ["weapon", "weapon", "helmet", "armor", "gloves", "boots"];
            const type = types[Math.floor(Math.random() * types.length)];
            const pool = ITEM_DB[type === 'weapon' ? 'weapon' : type].filter(item => this.lv >= item.reqLv);
            if (pool.length > 0) {
                const baseItem = pool[pool.length - 1]; 
                let statMultiplier = 1.0;
                if (grade === "중급") statMultiplier = 4.0;
                else if (grade === "하급") statMultiplier = 2.0;
                
                this.player.addItem({ ...baseItem, type, grade, id: Date.now() + Math.random(), stat: Math.floor(baseItem.stat * statMultiplier) });
            }
        }
        setTimeout(() => { 
            const map = WORLD_MAPS[gameState.currentMapId];
            let rx, ry; do { rx = Math.floor(Math.random() * map.width); ry = Math.floor(Math.random() * map.height); } while (gameState.objects.some(o => o.x === rx && o.y === ry));
            this.x = rx; this.y = ry; this.hp = this.maxHp; this.isDead = false; 
        }, 2500);
    }
}

export class Particle {
    constructor(x, y, text, color) { this.x = x; this.y = y; this.text = text; this.color = color; this.life = 60; this.oy = 0; }
    update() { this.life--; this.oy -= 0.5; }
    render(ctx, cx, cy) { ctx.fillStyle = this.color; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; const rx = (this.x * TILE_SIZE) - cx + (ctx.canvas.width / 2); const ry = (this.y * TILE_SIZE) - cy + (ctx.canvas.height / 2) + this.oy; ctx.fillText(this.text, rx, ry); }
}
