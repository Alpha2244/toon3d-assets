#!/usr/bin/env python3
"""Storyboard pages for movie part 2, scenes 1 and 2 (render p1..p8 first with tools/locations.sh)."""
from PIL import Image, ImageDraw, ImageFont
import os
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
O = 'stories/ulte-paon-wale-abba/sets/part-2/'
P = ['Pichle mahine. Sehan, subah: Abba potli baandh rahe hain', 'Ali: "Abba, mujhe bhi le chalo!"', 'Ali: "Ghora lao. Kaali ayaal wala."', 'Ami: "Aap khud waqt par aa jaiye."',
     'Andar: Ami Abba ka kurta tah karti hain', 'Ami: "Zaroori hai jaana?"', 'Abba: "Teen baar awaaz dunga."', 'Ami: "Chahe aap mar rahe hon."']
os.makedirs(O, exist_ok=True)
for n in range(2):
    page = Image.new('RGB', (1920, 1210), '#0d0f18')
    g = ImageDraw.Draw(page)
    g.text((20, 14), f'Part 2, scene {n + 1}', font=ImageFont.truetype(F, 34), fill='#ffd27a')
    for i in range(4):
        k = n * 4 + i
        x, y = (i % 2) * 960 + 8, 70 + (i // 2) * 570
        page.paste(Image.open(f'build/loc/f/p{k + 1}.png').convert('RGB').resize((944, 531)), (x, y))
        g.text((x + 6, y + 536), f'{k + 1}. {P[k]}', font=ImageFont.truetype(F, 26), fill='white')
    page.save(f'{O}board-page-{n + 1}.png')
