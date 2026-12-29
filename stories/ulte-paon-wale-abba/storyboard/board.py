from PIL import Image,ImageDraw,ImageFont
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb,fc,fd,fh=[ImageFont.truetype(a,b) for a,b in((B,20),(R,17),(B,21),(B,34))]
W,PH,CH,G=800,450,104,12
def panel(img,num,cam,line):
    c=Image.new('RGB',(W,PH+CH),'#15151c');c.paste(img.resize((W,PH)),(0,0));d=ImageDraw.Draw(c)
    d.text((12,PH+8),num,fill='#ffc45a',font=fb);d.text((74,PH+10),cam,fill='#9aa0b4',font=fc)
    words,lines,cur=line.split(),[],''
    for w in words:
        t=(cur+' '+w).strip()
        if d.textlength(t,font=fd)>W-30: lines.append(cur);cur=w
        else: cur=t
    lines.append(cur)
    for i,l in enumerate(lines[:2]): d.text((W//2,PH+52+i*28),l,fill='white',font=fd,anchor='mm')
    return c
def f(n): return Image.open(f'f/{n}.png').convert('RGB')
def sheet(title,rows,out):
    H=70+sum(r[0].height+G for r in rows)
    s=Image.new('RGB',(W*2+G*3,H),'#050508');d=ImageDraw.Draw(s);d.text((s.width//2,36),title,fill='white',font=fh,anchor='mm');y=70
    for r in rows:
        x=G
        for p in r: s.paste(p,(x,y));x+=p.width+G
        y+=r[0].height+G
    s.save(out,optimize=True)
def P(i,*a): return panel(f(i),*a)
big=Image.new('RGB',(W*2+G,907+CH),'#15151c');big.paste(f('0a').resize((W*2+G,907)),(0,0));_d=ImageDraw.Draw(big)
_d.text((12,915),'0A',fill='#ffc45a',font=fb);_d.text((74,917),'Wide shot: gaon aur chudailein, camera dheere andar',fill='#9aa0b4',font=fc);_d.text((W,959),'Mehar: Ya Allah, aaj raat koi mera naam na le.',fill='white',font=fd,anchor='mm')
sheet('ULTE PAON WALE ABBA - Storyboard 1 (Scene 1-4)',[
 [big],
 [P('1a','1A','Camera dheere dehleez ki taraf','Subah dehleez par Rabia ki chooriyan mileen, saja kar rakhi hui.'),P('1b','1B','Camera zameen par nishanon ke saath','Nishan ghar ki taraf aate lagte the, magar woh ja rahe the.')],
 [P('2a','2A','Door wide shot, baahir baarish','Ali: Ami, Abba ghora bhoolenge to nahi?'),P('2b','2B','Camera dheere Ami aur Mehar par','Ami: Mehar, agar mujhe kuch ho jaye, to ginti tu kare gi.')],
 [P('3a','3A','Camera Ali par, phir Ami ke haath par','Awaz: Ali beta... tera ghora laya hoon.  (Ami Ali ka mun band karti hai)'),P('3b','3B','Camera darwaze par ooper se neeche','Ami (sargoshi): Do baar. Yeh wohi thi.')],
 [P('4a','4A','Camera Ami par ruka hua','Ami: Ek... do... teen. Tere Abba aa gaye!'),P('4b','4B','Dolly zoom Mehar ke chehre par','Mehar: Ami, rukein...')]],'storyboard-1.png')
tri=Image.new('RGB',(W*2+G,426),'#15151c')
for i,(n,t) in enumerate((('f1','1. Abba muskurata hai'),('f2','2. Ankh jhapakti hai (blink)'),('f3','3. Sirf 1 second: CHUDAIL'))):
    x=i*(tri.width//3);im=f(n).crop((280,0,1000,720)).resize((330,330));tri.paste(im,(x+(tri.width//3-330)//2,8));ImageDraw.Draw(tri).text((x+tri.width//6,362),t,fill='white',font=fd,anchor='mm')
ImageDraw.Draw(tri).text((12,388),'6C  Chudail face flash: blink ke baad ek second ke liye asli chehra',fill='#ffc45a',font=fb)
sheet('ULTE PAON WALE ABBA - Storyboard 2 (Scene 5-8)',[
 [P('5a','5A','Camera neeche se ooper, chadar se chehre tak','Abba andar aaye. Bas ek lambi kali chadar, zameen par ghisatti hui.'),P('5b','5B','Medium shot','Ali: Abba! Mera ghora?')],
 [P('6a','6A','Camera farsh par, pairon ki taraf','Mehar: Airiyan aage thin. Ungliyan peeche.'),P('6b','6B','Haath chadar ke cut se nikalta hai (video test dekho)','Abba: Haath main dhula doon ga.')],
 [tri],
 [P('7a','7A','Camera Mehar ke gird ghoomta hai','Abba: Suna? Do baar. Jawab mat dena, beti.'),P('7b','7B','Haath se pakre camera jaisa','Baahir se: Mehar... bhaag...  (teesri baar!)')],
 [P('8a','8A','Camera jhatka, chadar zameen par','Chudail: Khol de, Mehar. Aaj dawat mein ek aur aa gaya.'),P('8b','8B','Camera Ali se peeche hatta hai, phir black','Dono Ami: Mehar... Mehar...')]],'storyboard-2.png')
