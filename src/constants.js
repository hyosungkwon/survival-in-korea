// --- Constants ---
export const TILE_SIZE = 64;
export const MOVEMENT_COOLDOWN = 150;
export const ATTACK_COOLDOWN = 500;
export const SAVE_KEY = 'BARAM_RPG_V2_FINAL';

export const ITEM_DB = {
    weapon: [
        { name: "목검", reqLv: 1, stat: 50, icon: "⚔️" },
        { name: "철검", reqLv: 10, stat: 500, icon: "🗡️" },
        { name: "강철검", reqLv: 50, stat: 5000, icon: "⚔️" },
        { name: "은장검", reqLv: 100, stat: 50000, icon: "🔱" },
        { name: "드래곤소드", reqLv: 200, stat: 500000, icon: "🔥" },
        { name: "카오스블레이드", reqLv: 300, stat: 5000000, icon: "🌌" }
    ],
    helmet: [
        { name: "가죽모자", reqLv: 1, stat: 20, icon: "👒" },
        { name: "철투구", reqLv: 10, stat: 200, icon: "🪖" },
        { name: "강철투구", reqLv: 50, stat: 2000, icon: "🛡️" },
        { name: "은투구", reqLv: 100, stat: 20000, icon: "💎" },
        { name: "풀헬름", reqLv: 200, stat: 200000, icon: "👑" },
        { name: "신화의관", reqLv: 300, stat: 2000000, icon: "✨" }
    ],
    armor: [
        { name: "천갑옷", reqLv: 1, stat: 50, icon: "👕" },
        { name: "가죽갑옷", reqLv: 10, stat: 500, icon: "🧥" },
        { name: "철갑옷", reqLv: 50, stat: 5000, icon: "🛡️" },
        { name: "강철갑옷", reqLv: 100, stat: 50000, icon: "🔩" },
        { name: "미스릴갑옷", reqLv: 200, stat: 500000, icon: "✨" },
        { name: "성기사갑옷", reqLv: 300, stat: 5000000, icon: "☀️" }
    ],
    gloves: [
        { name: "가죽장갑", reqLv: 1, stat: 10, icon: "🧤" },
        { name: "철장갑", reqLv: 10, stat: 100, icon: "🧤" },
        { name: "강철장갑", reqLv: 50, stat: 1000, icon: "🧤" },
        { name: "은장갑", reqLv: 100, stat: 10000, icon: "🧤" },
        { name: "건틀릿", reqLv: 200, stat: 100000, icon: "🥊" },
        { name: "신성한손길", reqLv: 300, stat: 1000000, icon: "🙌" }
    ],
    boots: [
        { name: "가죽장화", reqLv: 1, stat: 10, icon: "👞" },
        { name: "철장화", reqLv: 10, stat: 100, icon: "👞" },
        { name: "강철장화", reqLv: 50, stat: 1000, icon: "👞" },
        { name: "은장화", reqLv: 100, stat: 10000, icon: "👞" },
        { name: "그리브", reqLv: 200, stat: 100000, icon: "👢" },
        { name: "차원이동장화", reqLv: 300, stat: 1000000, icon: "👟" }
    ],
    material: [
        { name: "무기가루", type: "material", stat: 0, reqLv: 0, icon: "✨", grade: "최하급" },
        { name: "방어구가루", type: "material", stat: 0, reqLv: 0, icon: "🧪", grade: "최하급" },
        { name: "무기강화석", type: "material", stat: 0, reqLv: 0, icon: "💎", grade: "하급" },
        { name: "방어구강화석", type: "material", stat: 0, reqLv: 0, icon: "💎", grade: "하급" }
    ],
    consumable: [
        { name: "HP 물약(하급)", type: "consumable", effect: 0.05, icon: "🧪", grade: "하급", cooldown: 10000 },
        { name: "HP 물약(중급)", type: "consumable", effect: 0.10, icon: "⚗️", grade: "하급", cooldown: 10000 },
        { name: "HP 물약(상급)", type: "consumable", effect: 0.15, icon: "🍷", grade: "중급", cooldown: 10000 }
    ]
};

export const MONSTER_INFO = {
    "Slime": { lv: 1, hp: 15, exp: 20, color: "#2ecc71", size: 1.0, image: "src/monster/Slime.png" },
    "Goblin": { lv: 3, hp: 35, exp: 45, color: "#27ae60", size: 1.0, image: "src/monster/Goblin.png" },
    "Orc": { lv: 5, hp: 70, exp: 100, color: "#145a32", size: 1.0, image: "src/monster/Orc.png" },
    "Kobold": { lv: 6, hp: 90, exp: 130, color: "#8d6e63", size: 1.0, image: "src/monster/Kobold.png" },
    "Werewolf": { lv: 7, hp: 120, exp: 180, color: "#5d4037", size: 1.0, image: "src/monster/Werewolf.png" },
    "Skeleton": { lv: 8, hp: 160, exp: 240, color: "#ecf0f1", size: 1.0, image: "src/monster/Skeleton.png" },
    "Zombie": { lv: 9, hp: 200, exp: 320, color: "#7d6608", size: 1.0, image: "src/monster/Zombie.png" },
    "Ghoul": { lv: 10, hp: 260, exp: 450, color: "#4527a0", size: 1.0, image: "src/monster/Ghoul.png" },
    "Bugbear": { lv: 11, hp: 320, exp: 600, color: "#6e2c00", size: 1.0, image: "src/monster/Bugbear.png" },
    "Lizardman": { lv: 12, hp: 420, exp: 800, color: "#1e8449", size: 1.0, image: "src/monster/Lizardman.png" },
    "Harpy": { lv: 13, hp: 550, exp: 1100, color: "#f4d03f", size: 1.0, image: "src/monster/Harpy.png" },
    "Scorpion": { lv: 14, hp: 700, exp: 1500, color: "#ba4a00", size: 1.0, image: "src/monster/Scorpion.png" },
    "GiantAnt": { lv: 15, hp: 900, exp: 2000, color: "#922b21", size: 1.0, image: "src/monster/GiantAnt.png" },
    "Cyclops": { lv: 16, hp: 1100, exp: 2800, color: "#2e4053", size: 1.0, image: "src/monster/Cyclops.png" },
    "Minotaur": { lv: 17, hp: 1400, exp: 3800, color: "#512e5f", size: 1.0, image: "src/monster/Minotaur.png" },
    "Troll": { lv: 18, hp: 1800, exp: 5200, color: "#0b5345", size: 1.0, image: "src/monster/Troll.png" },
    "Ogre": { lv: 19, hp: 2300, exp: 7000, color: "#4d5656", size: 1.0, image: "src/monster/Ogre.png" },
    "Wyvern": { lv: 20, hp: 2800, exp: 10000, color: "#2471a3", size: 1.0, image: "src/monster/Wyvern.png" },
    "Golem": { lv: 21, hp: 3500, exp: 14000, color: "#2c3e50", size: 1.0, image: "src/monster/Golem.png" },
    "Gargoyle": { lv: 22, hp: 4500, exp: 20000, color: "#566573", size: 1.0, image: "src/monster/Gargoyle.png" },
    "Succubus": { lv: 23, hp: 6000, exp: 28000, color: "#c39bd3", size: 1.0, image: "src/monster/Succubus.png" },
    "Cerberus": { lv: 24, hp: 8000, exp: 40000, color: "#922b21", size: 1.0, image: "src/monster/Cerberus.png" },
    "DeathKnight": { lv: 25, hp: 10000, exp: 60000, color: "#17202a", size: 1.0, image: "src/monster/DeathKnight.png" },
    "Drake": { lv: 26, hp: 14000, exp: 90000, color: "#1a5276", size: 1.0, image: "src/monster/Drake.png" },
    "Beholder": { lv: 27, hp: 20000, exp: 140000, color: "#7b241c", size: 1.0, image: "src/monster/Beholder.png" },
    "Basilisk": { lv: 28, hp: 30000, exp: 220000, color: "#1d8348", size: 1.0, image: "src/monster/Basilisk.png" },
    "Cockatrice": { lv: 29, hp: 45000, exp: 350000, color: "#d4ac0d", size: 1.0, image: "src/monster/Cockatrice.png" },
    "BlackKnight": { lv: 30, hp: 70000, exp: 600000, color: "#000000", size: 1.0, image: "src/monster/BlackKnight.png" },
    "DeathLord": { lv: 35, hp: 100000, exp: 1000000, color: "#1a1a1b", size: 1.0, image: "src/monster/DeathLord.png" },
    "Lich": { lv: 40, hp: 180000, exp: 1800000, color: "#4a235a", size: 1.0, image: "src/monster/Lich.png" },
    "RedDragon": { lv: 45, hp: 350000, exp: 3500000, color: "#c0392b", size: 1.0, image: "src/monster/RedDragon.png" },
    "FrostGiant": { lv: 50, hp: 550000, exp: 6000000, color: "#a9cce3", size: 1.0, image: "src/monster/FrostGiant.png" },
    "Phoenix": { lv: 55, hp: 800000, exp: 10000000, color: "#e67e22", size: 1.0, image: "src/monster/Phoenix.png" },
    "AncientDragon": { lv: 60, hp: 1400000, exp: 20000000, color: "#145a32", size: 1.0, image: "src/monster/AncientDragon.png" },
    "ShadowKnight": { lv: 70, hp: 2500000, exp: 40000000, color: "#2c3e50", size: 1.0, image: "src/monster/ShadowKnight.png" },
    "GiantWorm": { lv: 80, hp: 4000000, exp: 80000000, color: "#7d6608", size: 1.0, image: "src/monster/GiantWorm.png" },
    "Kraken": { lv: 90, hp: 7000000, exp: 150000000, color: "#1a5276", size: 1.0, image: "src/monster/Kraken.png" },
    "Medusa": { lv: 100, hp: 12000000, exp: 300000000, color: "#1d8348", size: 1.0 },
    "Chimera": { lv: 110, hp: 20000000, exp: 600000000, color: "#922b21", size: 1.0 },
    "Sphinx": { lv: 120, hp: 35000000, exp: 1200000000, color: "#d4ac0d", size: 1.0 },
    "Hydra": { lv: 130, hp: 60000000, exp: 2500000000, color: "#145a32", size: 1.0 },
    "Behemoth": { lv: 140, hp: 100000000, exp: 5000000000, color: "#4d5656", size: 1.0, image: "src/monster/Behemoth.png" },
    "Archdemon": { lv: 150, hp: 180000000, exp: 10000000000, color: "#641e16", size: 1.0 },
    "Balrog": { lv: 160, hp: 300000000, exp: 20000000000, color: "#17202a", size: 1.0 },
    "Tiamat": { lv: 170, hp: 500000000, exp: 40000000000, color: "#7b241c", size: 1.0, image: "src/monster/Tiamat.png" },
    "Leviathan": { lv: 180, hp: 800000000, exp: 80000000000, color: "#1a5276", size: 1.0, image: "src/monster/Leviathan.png" },
    "Bahamut": { lv: 190, hp: 1400000000, exp: 150000000000, color: "#1a1a1b", size: 1.0 },
    "DragonLord": { lv: 200, hp: 2500000000, exp: 300000000000, color: "#c0392b", size: 1.0, image: "src/monster/DragonLord.png" },
    "DarkTitan": { lv: 210, hp: 4000000000, exp: 600000000000, color: "#2c3e50", size: 1.0, image: "src/monster/DarkTitan.png" },
    "VoidWalker": { lv: 220, hp: 7000000000, exp: 1200000000000, color: "#4a235a", size: 1.0, image: "src/monster/VoidWalker.png" },
    "SoulReaper": { lv: 230, hp: 12000000000, exp: 2500000000000, color: "#000000", size: 1.0, image: "src/monster/SoulReaper.png" },
    "AbyssalHorror": { lv: 240, hp: 20000000000, exp: 5000000000000, color: "#17202a", size: 1.0, image: "src/monster/AbyssalHorror.png" },
    "CelestialGuard": { lv: 250, hp: 35000000000, exp: 10000000000000, color: "#f1c40f", size: 1.0, image: "src/monster/CelestialGuard.png" },
    "Seraphim": { lv: 260, hp: 60000000000, exp: 20000000000000, color: "#f7dc6f", size: 1.0, image: "src/monster/Seraphim.png" },
    "DemiGod": { lv: 270, hp: 100000000000, exp: 40000000000000, color: "#e67e22", size: 1.0, image: "src/monster/DemiGod.png" },
    "AncientOne": { lv: 280, hp: 180000000000, exp: 80000000000000, color: "#145a32", size: 1.0, image: "src/monster/AncientOne.png" },
    "WorldEater": { lv: 290, hp: 300000000000, exp: 150000000000000, color: "#42271d", size: 1.0, image: "src/monster/WorldEater.png" },
    "ChaosOverlord": { lv: 300, hp: 5, exp: 300000000000000, color: "#000000", size: 1.0, image: "src/monster/ChaosOverlord.png" }
};
