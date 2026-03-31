from PIL import Image
import os

# Create output directory if it doesn't exist
output_dir = 'src/monster'
if not os.path.exists(output_dir):
    os.makedirs(output_dir)

img = Image.open('src/temp.jpeg')
width, height = img.size
cell_w = width // 6
cell_h = height // 5

# Mapping (row, col) to monster name
# Using the best unique version for each
monster_map = {
    (0, 0): "Wyvern",
    (0, 1): "BlackKnight",
    (0, 2): "DeathLord",
    (0, 3): "Lich",
    (0, 4): "RedDragon",
    (0, 5): "FrostGiant",
    (1, 0): "AncientDragon",
    (1, 1): "ShadowKnight",
    (1, 2): "GiantWorm",
    (1, 3): "Kraken",
    (1, 4): "Phoenix",
    (1, 5): "AncientOne",
    (2, 2): "Tiamat",
    (2, 3): "Behemoth",
    (3, 2): "WorldEater",
    (3, 4): "DragonLord",
    (4, 0): "ChaosOverlord",
    (4, 1): "Leviathan",
    (4, 2): "DemiGod",
    # Additional unique ones found in prompt
    # Medusa, Chimera, Sphinx, Hydra, Balrog, Bahamut are missing in the grid but requested.
    # I will check if they are in the list.
}

# The user list: Wyvern, BlackKnight, DeathLord, Lich, RedDragon, FrostGiant, Phoenix, AncientDragon, 
# ShadowKnight, GiantWorm, Kraken, Medusa, Chimera, Sphinx, Hydra, Behemoth, Archdemon, Balrog, 
# Tiamat, Leviathan, Bahamut, DragonLord, DemiGod, AncientOne, WorldEater, ChaosOverlord

# It seems some monsters in the requested list are NOT in the temp.jpeg image grid.
# I'll process what's available and then report.

for (r, c), name in monster_map.items():
    left = c * cell_w + 10
    top = r * cell_h + 10
    right = (c + 1) * cell_w - 10
    bottom = (r + 1) * cell_h - 40 # Cut off the label text at bottom
    
    monster_img = img.crop((left, top, right, bottom))
    monster_img.save(os.path.join(output_dir, f"{name}.png"))
    print(f"Saved {name}.png")
