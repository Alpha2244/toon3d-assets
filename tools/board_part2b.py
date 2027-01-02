#!/usr/bin/env python3
"""Storyboard pages for scenes 3 and 4 (render q1..q8 first with tools/locations.sh)."""
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
O = 'stories/ulte-paon-wale-abba/sets/part-2/'
P = ['Darwaza: Abba potli le kar jaane ko tayyar', 'Mehar: "Abba... mat jaiye."', 'Abba: "Dekh mere paon." Camera seedha paon par', 'Mehar ki aankhein: Abba ke paon dekh rahi hai',
     'Purana bus adda, shaam. Ghar wale chhodne aaye', 'Abba bus ke darwaze par', 'Ali: "Abba! Ghora mat bhoolna!"', 'Kacha raasta, bus door jati hui, do ghaseetne ke nishan']
for n in range(2):
    page = Image.new('RGB', (1920, 1210), '#0d0f18')
    g = ImageDraw.Draw(page)
    g.text((20, 14), f'Part 2, scene {n + 3}', font=ImageFont.truetype(F, 34), fill='#ffd27a')
    for i in range(4):
        k = n * 4 + i
        x, y = (i % 2) * 960 + 8, 70 + (i // 2) * 570
        page.paste(Image.open(f'build/loc/f/q{k + 1}.png').convert('RGB').resize((944, 531)), (x, y))
        g.text((x + 6, y + 536), f'{k + 1}. {P[k]}', font=ImageFont.truetype(F, 26), fill='white')
    page.save(f'{O}board-page-{n + 3}.png')
