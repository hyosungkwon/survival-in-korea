// --- World Maps Data ---
export const WORLD_MAPS = {
    "village": {
        name: "초보자 마을", groundColor: "#2ecc71", width: 100, height: 100,
        portals: [
            { x: 99, y: 50, target: "east_plains", tx: 1, ty: 30 },
            { x: 0, y: 50, target: "west_plains", tx: 58, ty: 30 },
            { x: 50, y: 0, target: "north_plains", tx: 30, ty: 58 },
            { x: 50, y: 99, target: "south_plains", tx: 30, ty: 1 },
            { x: 10, y: 10, target: "silver_knight_town", tx: 50, ty: 80 }
        ],
        monsters: []
    },
    "east_plains": {
        name: "동쪽 평원", groundColor: "#58d68d", width: 60, height: 60,
        portals: [
            { x: 0, y: 30, target: "village", tx: 98, ty: 50 },
            { x: 59, y: 30, target: "silver_knight_town", tx: 1, ty: 50 }
        ],
        monsters: [{ type: "Slime", count: 50, lv: 1 }]
    },
    "silver_knight_town": {
        name: "은기사 마을", groundColor: "#bdc3c7", width: 100, height: 100,
        portals: [
            { x: 0, y: 50, target: "east_plains", tx: 58, ty: 30 },
            { x: 50, y: 99, target: "village", tx: 11, ty: 11 },
            { x: 50, y: 0, target: "dragon_valley_entrance", tx: 30, ty: 58, minLevel: 30 },
            { x: 99, y: 50, target: "giran_town", tx: 1, ty: 50 }
        ],
        monsters: []
    },
    "dragon_valley_entrance": {
        name: "용의 계곡 입구", groundColor: "#8d6e63", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "silver_knight_town", tx: 50, ty: 1 },
            { x: 30, y: 0, target: "dragon_valley_depth", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "DeathLord", count: 40, lv: 35 }]
    },
    "dragon_valley_depth": {
        name: "용의 계곡 심층", groundColor: "#7e5141", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "dragon_valley_entrance", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "lich_sanctum", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Lich", count: 30, lv: 40 }]
    },
    "lich_sanctum": {
        name: "리치의 성소", groundColor: "#566573", width: 40, height: 40,
        portals: [
            { x: 0, y: 20, target: "dragon_valley_depth", tx: 58, ty: 30 },
            { x: 20, y: 0, target: "fire_valley", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "RedDragon", count: 10, lv: 45 }]
    },
    "fire_valley": {
        name: "화룡의 둥지", groundColor: "#c0392b", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "lich_sanctum", tx: 20, ty: 1 },
            { x: 30, y: 0, target: "oren_town", tx: 50, ty: 98 }
        ],
        monsters: [{ type: "RedDragon", count: 30, lv: 50 }]
    },
    "oren_town": {
        name: "오렌 마을", groundColor: "#ebf5fb", width: 100, height: 100,
        portals: [
            { x: 50, y: 99, target: "fire_valley", tx: 30, ty: 1 },
            { x: 0, y: 50, target: "ice_lake", tx: 58, ty: 30 },
            { x: 50, y: 0, target: "ancient_shrine", tx: 50, ty: 98, minLevel: 55 },
            { x: 99, y: 50, target: "aden_castle", tx: 1, ty: 50 }
        ],
        monsters: []
    },
    "ice_lake": {
        name: "얼음 호수", groundColor: "#d6eaf8", width: 60, height: 60,
        portals: [
            { x: 59, y: 30, target: "oren_town", tx: 1, ty: 50 },
            { x: 30, y: 0, target: "frost_cave", tx: 15, ty: 28 }
        ],
        monsters: [{ type: "FrostGiant", count: 40, lv: 50 }]
    },
    "frost_cave": {
        name: "서리 동굴", groundColor: "#f4f8fb", width: 30, height: 30,
        portals: [
            { x: 15, y: 29, target: "ice_lake", tx: 30, ty: 1 },
            { x: 15, y: 0, target: "phoenix_perch", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Phoenix", count: 20, lv: 55 }]
    },
    "phoenix_perch": {
        name: "불사조의 횃대", groundColor: "#e67e22", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "frost_cave", tx: 15, ty: 1 }
        ],
        monsters: [{ type: "Phoenix", count: 40, lv: 58 }]
    },
    "ancient_shrine": {
        name: "고대 성소", groundColor: "#52be80", width: 100, height: 100,
        portals: [
            { x: 50, y: 99, target: "oren_town", tx: 50, ty: 1 }
        ],
        monsters: [{ type: "AncientDragon", count: 20, lv: 60 }]
    },
    "west_plains": {
        name: "서쪽 평원", groundColor: "#58d68d", width: 60, height: 60,
        portals: [{ x: 59, y: 30, target: "village", tx: 1, ty: 50 }],
        monsters: [{ type: "Slime", count: 50, lv: 1 }]
    },
    "north_plains": {
        name: "북쪽 평원", groundColor: "#48c9b0", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "village", tx: 50, ty: 1 },
            { x: 30, y: 0, target: "orc_outpost", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Goblin", count: 40, lv: 3 }]
    },
    "south_plains": {
        name: "남쪽 평원", groundColor: "#48c9b0", width: 60, height: 60,
        portals: [
            { x: 30, y: 0, target: "village", tx: 50, ty: 98 },
            { x: 30, y: 59, target: "hidden_cave", tx: 15, ty: 1 }
        ],
        monsters: [{ type: "Goblin", count: 40, lv: 3 }]
    },
    "orc_outpost": {
        name: "오크 전초기지", groundColor: "#d35400", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "north_plains", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "orc_hq", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Orc", count: 60, lv: 5 }]
    },
    "orc_hq": {
        name: "오크 본진", groundColor: "#c0392b", width: 80, height: 80,
        portals: [
            { x: 0, y: 30, target: "orc_outpost", tx: 58, ty: 30 },
            { x: 79, y: 40, target: "abandoned_temple", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Orc", count: 100, lv: 7 }]
    },
    "hidden_cave": {
        name: "고블린 비밀동굴", groundColor: "#7f8c8d", width: 30, height: 30,
        portals: [{ x: 15, y: 0, target: "south_plains", tx: 30, ty: 58 }],
        monsters: [{ type: "Goblin", count: 80, lv: 4 }]
    },
    "abandoned_temple": {
        name: "버려진 신전", groundColor: "#95a5a6", width: 60, height: 60,
        portals: [
            { x: 0, y: 30, target: "orc_hq", tx: 78, ty: 40 },
            { x: 30, y: 0, target: "trial_ground", tx: 15, ty: 28 }
        ],
        monsters: [{ type: "Orc", count: 40, lv: 8 }, { type: "Goblin", count: 40, lv: 6 }]
    },
    "trial_ground": {
        name: "시련의 장", groundColor: "#566573", width: 30, height: 30,
        portals: [
            { x: 15, y: 29, target: "abandoned_temple", tx: 30, ty: 1 },
            { x: 15, y: 0, target: "kobold_forest", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Orc", count: 60, lv: 10 }, { type: "Goblin", count: 60, lv: 10 }]
    },
    "kobold_forest": {
        name: "코볼트 숲", groundColor: "#27ae60", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "trial_ground", tx: 15, ty: 1 },
            { x: 30, y: 0, target: "werewolf_valley", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Kobold", count: 60, lv: 6 }]
    },
    "werewolf_valley": {
        name: "늑대인간 계곡", groundColor: "#2ecc71", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "kobold_forest", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "undead_graveyard", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Werewolf", count: 70, lv: 7 }]
    },
    "undead_graveyard": {
        name: "망자의 무덤", groundColor: "#909497", width: 60, height: 60,
        portals: [
            { x: 0, y: 30, target: "werewolf_valley", tx: 58, ty: 30 },
            { x: 30, y: 0, target: "zombie_swamp", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Skeleton", count: 80, lv: 8 }]
    },
    "zombie_swamp": {
        name: "좀비 늪지대", groundColor: "#52be80", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "undead_graveyard", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "ghoul_catacombs", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Zombie", count: 80, lv: 9 }]
    },
    "ghoul_catacombs": {
        name: "구울 지하묘지", groundColor: "#5d6d7e", width: 60, height: 60,
        portals: [
            { x: 0, y: 30, target: "zombie_swamp", tx: 58, ty: 30 },
            { x: 30, y: 0, target: "bugbear_cave", tx: 30, ty: 28 }
        ],
        monsters: [{ type: "Ghoul", count: 90, lv: 10 }]
    },
    "bugbear_cave": {
        name: "버그베어 동굴", groundColor: "#a1887f", width: 30, height: 30,
        portals: [
            { x: 30, y: 15, target: "lizardman_coast", tx: 1, ty: 15 },
            { x: 15, y: 29, target: "ghoul_catacombs", tx: 30, ty: 1 }
        ],
        monsters: [{ type: "Bugbear", count: 40, lv: 11 }]
    },
    "lizardman_coast": {
        name: "리자드맨 해안", groundColor: "#5dade2", width: 60, height: 60,
        portals: [
            { x: 0, y: 15, target: "bugbear_cave", tx: 29, ty: 15 },
            { x: 30, y: 0, target: "harpy_nest", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Lizardman", count: 70, lv: 12 }]
    },
    "harpy_nest": {
        name: "하피의 둥지", groundColor: "#aed6f1", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "lizardman_coast", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "scorpion_desert", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Harpy", count: 60, lv: 13 }]
    },
    "scorpion_desert": {
        name: "전갈 사막", groundColor: "#f5cbad", width: 60, height: 60,
        portals: [
            { x: 0, y: 30, target: "harpy_nest", tx: 58, ty: 30 },
            { x: 30, y: 0, target: "giant_ant_hill", tx: 15, ty: 28 }
        ],
        monsters: [{ type: "Scorpion", count: 80, lv: 14 }]
    },
    "giant_ant_hill": {
        name: "거대 개미굴", groundColor: "#d35400", width: 30, height: 30,
        portals: [
            { x: 15, y: 29, target: "scorpion_desert", tx: 30, ty: 1 },
            { x: 15, y: 0, target: "giran_town", tx: 50, ty: 98, minLevel: 20 }
        ],
        monsters: [{ type: "GiantAnt", count: 100, lv: 15 }]
    },
    "giran_town": {
        name: "기란 마을", groundColor: "#f9e79f", width: 100, height: 100,
        portals: [
            { x: 50, y: 99, target: "giant_ant_hill", tx: 15, ty: 1 },
            { x: 50, y: 0, target: "cyclops_canyon", tx: 30, ty: 58 }
        ],
        monsters: []
    },
    "cyclops_canyon": {
        name: "외눈박이 협곡", groundColor: "#aeb6bf", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "giran_town", tx: 50, ty: 1 },
            { x: 59, y: 30, target: "minotaur_maze", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Cyclops", count: 40, lv: 16 }]
    },
    "minotaur_maze": {
        name: "미노타우르스 미로", groundColor: "#85929e", width: 80, height: 80,
        portals: [
            { x: 0, y: 30, target: "cyclops_canyon", tx: 58, ty: 30 },
            { x: 40, y: 0, target: "troll_bridge", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Minotaur", count: 80, lv: 17 }]
    },
    "troll_bridge": {
        name: "트로울 다리", groundColor: "#48c9b0", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "minotaur_maze", tx: 40, ty: 1 },
            { x: 30, y: 0, target: "ogre_land", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Troll", count: 50, lv: 18 }]
    },
    "ogre_land": {
        name: "오우거 땅", groundColor: "#95a5a6", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "troll_bridge", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "wyvern_peaks", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Ogre", count: 60, lv: 19 }]
    },
    "wyvern_peaks": {
        name: "와이번 봉우리", groundColor: "#d6eaf8", width: 60, height: 60,
        portals: [
            { x: 0, y: 30, target: "ogre_land", tx: 58, ty: 30 },
            { x: 30, y: 0, target: "golem_quarry", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "Wyvern", count: 50, lv: 20 }]
    },
    "golem_quarry": {
        name: "골렘 채석장", groundColor: "#85929e", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "wyvern_peaks", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "gargoyle_tower_1", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Golem", count: 50, lv: 21 }]
    },
    "gargoyle_tower_1": {
        name: "가고일 탑 1층", groundColor: "#5d6d7e", width: 40, height: 40,
        portals: [
            { x: 0, y: 20, target: "golem_quarry", tx: 58, ty: 30 },
            { x: 39, y: 20, target: "succubus_parlor", tx: 1, ty: 20 }
        ],
        monsters: [{ type: "Gargoyle", count: 40, lv: 22 }]
    },
    "succubus_parlor": {
        name: "서큐버스의 방", groundColor: "#8e44ad", width: 40, height: 40,
        portals: [
            { x: 0, y: 20, target: "gargoyle_tower_1", tx: 38, ty: 20 },
            { x: 20, y: 0, target: "cerberus_gate", tx: 15, ty: 28 }
        ],
        monsters: [{ type: "Succubus", count: 40, lv: 23 }]
    },
    "cerberus_gate": {
        name: "케르베로스의 문", groundColor: "#c0392b", width: 30, height: 30,
        portals: [
            { x: 15, y: 29, target: "succubus_parlor", tx: 20, ty: 1 },
            { x: 29, y: 15, target: "death_knight_hall", tx: 1, ty: 15 }
        ],
        monsters: [{ type: "Cerberus", count: 20, lv: 24 }]
    },
    "death_knight_hall": {
        name: "데스나이트 홀", groundColor: "#34495e", width: 60, height: 60,
        portals: [
            { x: 0, y: 15, target: "cerberus_gate", tx: 28, ty: 15 },
            { x: 30, y: 0, target: "drake_nest", tx: 30, ty: 58 }
        ],
        monsters: [{ type: "DeathKnight", count: 60, lv: 25 }]
    },
    "drake_nest": {
        name: "드레이크 둥지", groundColor: "#566573", width: 60, height: 60,
        portals: [
            { x: 30, y: 59, target: "death_knight_hall", tx: 30, ty: 1 },
            { x: 59, y: 30, target: "beholder_lair", tx: 1, ty: 30 }
        ],
        monsters: [{ type: "Drake", count: 40, lv: 26 }]
    },
    "beholder_lair": {
        name: "비홀더의 레어", groundColor: "#8e44ad", width: 60, height: 60,
        portals: [
            { x: 0, y: 30, target: "drake_nest", tx: 58, ty: 30 },
            { x: 30, y: 0, target: "basilisk_cave", tx: 15, ty: 28 }
        ],
        monsters: [{ type: "Beholder", count: 50, lv: 27 }]
    },
    "basilisk_cave": {
        name: "바실리스크 굴", groundColor: "#16a085", width: 30, height: 30,
        portals: [
            { x: 15, y: 29, target: "beholder_lair", tx: 30, ty: 1 },
            { x: 29, y: 15, target: "cockatrice_woods", tx: 1, ty: 15 }
        ],
        monsters: [{ type: "Basilisk", count: 40, lv: 28 }]
    },
    "cockatrice_woods": {
        name: "코카트리스 숲", groundColor: "#f1c40f", width: 60, height: 60,
        portals: [
            { x: 0, y: 15, target: "basilisk_cave", tx: 28, ty: 15 },
            { x: 30, y: 0, target: "black_knight_castle", tx: 40, ty: 78 }
        ],
        monsters: [{ type: "Cockatrice", count: 60, lv: 29 }]
    },
    "black_knight_castle": {
        name: "흑기사 성", groundColor: "#34495e", width: 80, height: 80,
        portals: [
            { x: 40, y: 79, target: "cockatrice_woods", tx: 30, ty: 1 },
            { x: 40, y: 0, target: "aden_castle", tx: 50, ty: 98, minLevel: 40 }
        ],
        monsters: [{ type: "BlackKnight", count: 100, lv: 30 }]
    },
    "aden_castle": {
        name: "아덴 성", groundColor: "#fef9e7", width: 100, height: 100,
        portals: [
            { x: 50, y: 99, target: "black_knight_castle", tx: 40, ty: 1 },
            { x: 0, y: 50, target: "oren_town", tx: 98, ty: 50 },
            { x: 99, y: 50, target: "heine_coastal_road_1", tx: 1, ty: 30, minLevel: 60 }
        ],
        monsters: []
    },
    // --- Heine Region (Lv. 70 ~ 120) ---
    "heine_coastal_road_1": {
        name: "하이네 해안도로 1", groundColor: "#5dade2", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "aden_castle", tx: 98, ty: 50 }, { x: 59, y: 30, target: "heine_coastal_road_2", tx: 1, ty: 30 }],
        monsters: [{ type: "ShadowKnight", count: 60, lv: 70 }]
    },
    "heine_coastal_road_2": {
        name: "하이네 해안도로 2", groundColor: "#5dade2", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "heine_coastal_road_1", tx: 58, ty: 30 }, { x: 59, y: 30, target: "heine_town", tx: 1, ty: 50 }],
        monsters: [{ type: "GiantWorm", count: 60, lv: 80 }]
    },
    "heine_town": {
        name: "하이네 마을", groundColor: "#a9cce3", width: 100, height: 100,
        portals: [
            { x: 0, y: 50, target: "heine_coastal_road_2", tx: 58, ty: 30 },
            { x: 50, y: 0, target: "underwater_cave_1", tx: 30, ty: 58, minLevel: 90 },
            { x: 99, y: 50, target: "diad_fortress", tx: 1, ty: 50, minLevel: 130 }
        ],
        monsters: []
    },
    "underwater_cave_1": {
        name: "수중 동굴 1층", groundColor: "#2e86c1", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "heine_town", tx: 50, ty: 1 }, { x: 30, y: 0, target: "underwater_cave_2", tx: 30, ty: 58 }],
        monsters: [{ type: "Kraken", count: 50, lv: 90 }]
    },
    "underwater_cave_2": {
        name: "수중 동굴 2층", groundColor: "#3498db", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "underwater_cave_1", tx: 30, ty: 1 }, { x: 59, y: 30, target: "medusa_lair", tx: 1, ty: 30 }],
        monsters: [{ type: "Kraken", count: 60, lv: 95 }]
    },
    "medusa_lair": {
        name: "메두사의 거처", groundColor: "#58d68d", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "underwater_cave_2", tx: 58, ty: 30 }, { x: 30, y: 0, target: "chimera_valley", tx: 30, ty: 58 }],
        monsters: [{ type: "Medusa", count: 40, lv: 100 }]
    },
    "chimera_valley": {
        name: "키메라 계곡", groundColor: "#e6b0aa", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "medusa_lair", tx: 30, ty: 1 }, { x: 59, y: 30, target: "sphinx_desert", tx: 1, ty: 30 }],
        monsters: [{ type: "Chimera", count: 50, lv: 110 }]
    },
    "sphinx_desert": {
        name: "스핑크스 사막", groundColor: "#f4d03f", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "chimera_valley", tx: 58, ty: 30 }],
        monsters: [{ type: "Sphinx", count: 40, lv: 120 }]
    },
    // --- Diad Region (Lv. 130 ~ 200) ---
    "diad_fortress": {
        name: "디아드 요새", groundColor: "#566573", width: 100, height: 100,
        portals: [
            { x: 0, y: 50, target: "heine_town", tx: 98, ty: 50 },
            { x: 50, y: 0, target: "demon_dungeon_1", tx: 30, ty: 58, minLevel: 150 },
            { x: 99, y: 50, target: "elven_forest_town", tx: 1, ty: 50, minLevel: 210 }
        ],
        monsters: []
    },
    "hydra_swamp": {
        name: "히드라 늪지대", groundColor: "#2ecc71", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "diad_fortress", tx: 50, ty: 1 }, { x: 30, y: 0, target: "behemoth_ravine", tx: 30, ty: 58 }],
        monsters: [{ type: "Hydra", count: 40, lv: 130 }]
    },
    "behemoth_ravine": {
        name: "베히모스 협곡", groundColor: "#95a5a6", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "hydra_swamp", tx: 30, ty: 1 }, { x: 59, y: 30, target: "demon_dungeon_1", tx: 1, ty: 30 }],
        monsters: [{ type: "Behemoth", count: 40, lv: 140 }]
    },
    "demon_dungeon_1": {
        name: "마계 던전 1층", groundColor: "#c0392b", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "behemoth_ravine", tx: 58, ty: 30 }, { x: 30, y: 0, target: "demon_dungeon_2", tx: 30, ty: 58 }],
        monsters: [{ type: "Archdemon", count: 50, lv: 150 }]
    },
    "demon_dungeon_2": {
        name: "마계 던전 2층", groundColor: "#34495e", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "demon_dungeon_1", tx: 30, ty: 1 }, { x: 59, y: 30, target: "balrog_altar", tx: 1, ty: 30 }],
        monsters: [{ type: "Balrog", count: 40, lv: 160 }]
    },
    "balrog_altar": {
        name: "발록의 제단", groundColor: "#e74c3c", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "demon_dungeon_2", tx: 58, ty: 30 }, { x: 30, y: 0, target: "tiamat_temple", tx: 30, ty: 58 }],
        monsters: [{ type: "Tiamat", count: 30, lv: 170 }]
    },
    "tiamat_temple": {
        name: "티아마트 신전", groundColor: "#5dade2", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "balrog_altar", tx: 30, ty: 1 }, { x: 59, y: 30, target: "leviathan_depths", tx: 1, ty: 30 }],
        monsters: [{ type: "Tiamat", count: 30, lv: 180 }]
    },
    "leviathan_depths": {
        name: "레비아탄 심해", groundColor: "#566573", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "tiamat_temple", tx: 58, ty: 30 }, { x: 30, y: 0, target: "bahamut_lair", tx: 30, ty: 58 }],
        monsters: [{ type: "Bahamut", count: 20, lv: 190 }]
    },
    "bahamut_lair": {
        name: "바하무트의 레어", groundColor: "#ec7063", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "leviathan_depths", tx: 30, ty: 1 }, { x: 59, y: 30, target: "dragon_lord_hall", tx: 1, ty: 30 }],
        monsters: [{ type: "DragonLord", count: 20, lv: 200 }]
    },
    "dragon_lord_hall": {
        name: "용왕의 전당", groundColor: "#85929e", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "bahamut_lair", tx: 58, ty: 30 }],
        monsters: [{ type: "DragonLord", count: 30, lv: 205 }]
    },
    // --- Elven Region (Lv. 210 ~ 300) ---
    "elven_forest_town": {
        name: "엘븐 포레스트", groundColor: "#2ecc71", width: 100, height: 100,
        portals: [
            { x: 0, y: 50, target: "diad_fortress", tx: 98, ty: 50 },
            { x: 50, y: 0, target: "void_plains_1", tx: 30, ty: 58, minLevel: 250 }
        ],
        monsters: []
    },
    "dark_titan_forest": {
        name: "다크 타이탄의 숲", groundColor: "#85929e", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "elven_forest_town", tx: 50, ty: 1 }, { x: 30, y: 0, target: "void_plains_1", tx: 30, ty: 58 }],
        monsters: [{ type: "DarkTitan", count: 40, lv: 210 }]
    },
    "void_plains_1": {
        name: "허공의 평원 1", groundColor: "#9b59b6", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "dark_titan_forest", tx: 30, ty: 1 }, { x: 59, y: 30, target: "void_plains_2", tx: 1, ty: 30 }],
        monsters: [{ type: "VoidWalker", count: 50, lv: 220 }]
    },
    "void_plains_2": {
        name: "허공의 평원 2", groundColor: "#566573", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "void_plains_1", tx: 58, ty: 30 }, { x: 30, y: 0, target: "soul_reaper_field", tx: 30, ty: 58 }],
        monsters: [{ type: "SoulReaper", count: 40, lv: 230 }]
    },
    "soul_reaper_field": {
        name: "영혼 수확자의 들판", groundColor: "#34495e", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "void_plains_2", tx: 30, ty: 1 }, { x: 59, y: 30, target: "abyssal_abyss", tx: 1, ty: 30 }],
        monsters: [{ type: "AbyssalHorror", count: 40, lv: 240 }]
    },
    "abyssal_abyss": {
        name: "심연의 나락", groundColor: "#f4d03f", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "soul_reaper_field", tx: 58, ty: 30 }, { x: 30, y: 0, target: "celestial_gate", tx: 30, ty: 58 }],
        monsters: [{ type: "CelestialGuard", count: 30, lv: 250 }]
    },
    "celestial_gate": {
        name: "천상의 문", groundColor: "#fcf3cf", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "abyssal_abyss", tx: 30, ty: 1 }, { x: 59, y: 30, target: "seraphim_sanctuary", tx: 1, ty: 30 }],
        monsters: [{ type: "Seraphim", count: 30, lv: 260 }]
    },
    "seraphim_sanctuary": {
        name: "치천사의 성소", groundColor: "#f39c12", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "celestial_gate", tx: 58, ty: 30 }, { x: 30, y: 0, target: "demi_god_throne", tx: 30, ty: 58 }],
        monsters: [{ type: "Seraphim", count: 30, lv: 270 }]
    },
    "demi_god_throne": {
        name: "반신의 옥좌", groundColor: "#27ae60", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "seraphim_sanctuary", tx: 30, ty: 1 }, { x: 59, y: 30, target: "ancient_one_cave", tx: 1, ty: 30 }],
        monsters: [{ type: "DemiGod", count: 20, lv: 270 }]
    },
    "ancient_one_cave": {
        name: "고대신의 동굴", groundColor: "#8d6e63", width: 60, height: 60,
        portals: [{ x: 0, y: 30, target: "demi_god_throne", tx: 58, ty: 30 }, { x: 30, y: 0, target: "world_eater_void", tx: 30, ty: 58 }],
        monsters: [{ type: "AncientOne", count: 20, lv: 280 }]
    },
    "world_eater_void": {
        name: "세계 포식자의 공허", groundColor: "#566573", width: 60, height: 60,
        portals: [{ x: 30, y: 59, target: "ancient_one_cave", tx: 30, ty: 1 }, { x: 59, y: 30, target: "chaos_realm", tx: 1, ty: 30 }],
        monsters: [{ type: "WorldEater", count: 20, lv: 295 }]
    },
    "chaos_realm": {
        name: "혼돈의 영역", groundColor: "#5d6d7e", width: 100, height: 100,
        portals: [{ x: 0, y: 50, target: "world_eater_void", tx: 58, ty: 30 }],
        monsters: [{ type: "ChaosOverlord", count: 30, lv: 300 }]
    }
};

export const WORLD_MAP_COORDS = {};
export function generateWorldMapLayout() {
    const spacing = 140;
    const queue = [{id: "village", x: 0, y: 0}];
    WORLD_MAP_COORDS["village"] = {x: 0, y: 0};
    const visited = new Set(["village"]);

    let head = 0;
    while(head < queue.length) {
        const curr = queue[head++];
        const data = WORLD_MAPS[curr.id];
        if(!data) continue;
        data.portals.forEach(p => {
            if(!visited.has(p.target)) {
                let dx = 0, dy = 0;
                if (p.x === 0) dx = -1;
                else if (p.x >= data.width - 1) dx = 1;
                else if (p.y === 0) dy = -1;
                else if (p.y >= data.height - 1) dy = 1;
                else dx = 1;

                let nx = curr.x + dx, ny = curr.y + dy;
                let attempts = 0;
                while(Object.values(WORLD_MAP_COORDS).some(v => v.x === nx && v.y === ny) && attempts < 50) {
                    if (dx !== 0) ny++; else nx++;
                    attempts++;
                }
                WORLD_MAP_COORDS[p.target] = {x: nx, y: ny};
                visited.add(p.target);
                queue.push({id: p.target, x: nx, y: ny});
            }
        });
    }
}
generateWorldMapLayout();
