#!/usr/bin/env python3
"""Put the rendered panels of set 1 on storyboard pages."""
from PIL import Image, ImageDraw, ImageFont

F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
D, O = 'build/loc/f/', 'stories/ulte-paon-wale-abba/sets/set-1/'
P = [('la1', 'Gaon ki raat'), ('m1', 'Mehar: "dua ki thi ke Abba ghar na aayen"'), ('m2', 'Bahar se awaaz: "Mehar..." (ek)'), ('m3', 'Phir: "Mehar..." (do)'),
     ('v1', '"Woh darwaza nahi torti"'), ('r1', 'Rabia apne palang par so rahi hai'), ('r5', 'Bahar: woh pyari awaaz mein bulati hai'), ('r2', 'Awaaz: "Rabia..." aankh khulti hai'),
     ('r3', 'Nange paon uth-ti hai'), ('r4', 'Khushi se kundi kholti hai'), ('r6', 'Darwaza khulte hi hamla'), ('r7', 'Door le ja rahi hai (kamre se manzar)'),
     ('r8', 'Subah: chooriyan, ek ke upar ek'), ('m4', 'Gaon wale jama, keechar mein nishan'), ('m5', '"Us raat hamari baari thi"')]
pages = (len(P) + 3) // 4
for n in range(pages):
    page = Image.new('RGB', (1920, 1210), '#0d0f18')
    g = ImageDraw.Draw(page)
    g.text((20, 14), f'Set 1  (page {n + 1}/{pages})', font=ImageFont.truetype(F, 34), fill='#ffd27a')
    for i, (k, cap) in enumerate(P[n * 4:n * 4 + 4]):
        x, y = (i % 2) * 960 + 8, 70 + (i // 2) * 570
        page.paste(Image.open(D + k + '.png').convert('RGB').resize((944, 531)), (x, y))
        g.text((x + 6, y + 536), f'{n * 4 + i + 1}. {cap}', font=ImageFont.truetype(F, 26), fill='white')
    page.save(f'{O}board-page-{n + 1}.png')
