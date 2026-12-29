from PIL import Image,ImageDraw,ImageFont
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb,fc,fd,fh=[ImageFont.truetype(a,b) for a,b in((B,18),(R,15),(B,18),(B,34))]
W,PH,CH,G=640,360,106,10
def wrap(d,t,f,w):
    out,cur=[],''
    for word in t.split():
        n=(cur+' '+word).strip()
        if d.textlength(n,font=f)>w: out.append(cur);cur=word
        else: cur=n
    return out+[cur]
def panel(img,num,cam,line):
    c=Image.new('RGB',(W,PH+CH),'#15151c');c.paste(Image.open(f'f/{img}.png').convert('RGB').resize((W,PH)),(0,0));d=ImageDraw.Draw(c)
    d.text((10,PH+7),num,fill='#ffc45a',font=fb);d.text((62,PH+9),cam,fill='#9aa0b4',font=fc)
    for i,l in enumerate(wrap(d,line,fd,W-24)[:3]): d.text((W//2,PH+44+i*23),l,fill='white',font=fd,anchor='mm')
    return c
def page(title,items,out):
    rows=(len(items)+2)//3;s=Image.new('RGB',(W*3+G*4,70+rows*(PH+CH+G)),'#050508');d=ImageDraw.Draw(s);d.text((s.width//2,36),title,fill='white',font=fh,anchor='mm')
    for i,it in enumerate(items): s.paste(panel(*it),(G+(i%3)*(W+G),70+(i//3)*(PH+CH+G)))
    s.save(out,optimize=True)
page('ULTE PAON WALE ABBA v2 - Page 1 (Scene 1-3)',[
 ('pov','1A','Mehar ki aankhon se: ungliyan','Voice: Mehar... (ek)  Mehar... (do)'),('face','1B','Close-up, dheere andar','Agar teesri awaz aayi, to woh Abba hain.'),('0a','2A','Wide: gaon, dheere andar','Hamare gaon ki chudail darwaza nahi torti.'),
 ('crawl','2B','Chudail camera ki taraf, tirchha + jhatka','Woh aap se khulwati hai.'),('1a','2C','Cheez par close: chooriyan','Subah dehleez par us ki chooriyan mileen.'),('1b','2D','Zameen ke paas, nishanon ke saath','Lagta tha koi aaya hai. Magar koi gaya tha.'),
 ('2a','3A','Wide: darwaza, baahir baarish','Ali: Abba ghora bhoolenge to nahi?'),('latch','3B','Cheez par close: kundi, sandooq','Ami ne kundi lagayi. Taala lagaya.'),('2b','3C','Do log, dheere andar','Ami: Agar mujhe kuch ho jaye, to ginti tu kare gi.'),
 ('scar','3D','Hathely par close-up','Woh nishan kis ke danton ka tha?')],'v2-page-1.png')
page('ULTE PAON WALE ABBA v2 - Page 2 (Scene 4-6)',[
 ('crack','4A','Darwaze ki darz se (naya idea)','Darz se koi mujhe dekh raha tha.'),('3a','4B','Ali aur haath par','Ami ka haath us ke mun par ja laga.'),('3b','4C','Darwaze par ooper se neeche','Kisi ne darwaze par nakhun phera.'),
 ('4a','5A','Close-up ruka hua','Ami: Ek. Do. Teen. Tere Abba aa gaye!'),('4b','5B','Dolly zoom chehre par','Teen to thay. Magar teen naam thay.'),('5a','5C','Neeche se ooper, chadar se chehre tak','Bas ek lambi kali chadar, zameen par ghisatti hui.'),
 ('5b','5D','Medium shot','Chadar ke beech se ek haath nikla. Haath mein ghora tha.'),('6a','6A','Camera farsh par','Airiyan aage thin. Ungliyan peeche.'),('6b','6B','Haath chadar ke beech se (video test)','Abba: Haath main dhula doon ga.'),
 ('f1','6C-1','Close-up','Abba muskurata hai.'),('f2','6C-2','Blink','Ankh jhapakti hai.'),('f3','6C-3','Sirf 1 second, jhatka','CHUDAIL')],'v2-page-2.png')
page('ULTE PAON WALE ABBA v2 - Page 3 (Scene 7-8)',[
 ('7a','7A','Camera ghoomta hai','Abba: Suna? Do baar. Jawab mat dena.'),('7b','7B','Haath se pakre camera jaisa','Baahir se: Mehar... bhaag... (teesri baar!)'),('8a','8A','Jhatka, chadar zameen par','Chudail: Aaj dawat mein ek aur aa gaya.'),
 ('upside','8B','Ulti chudail, camera tirchha','Chudail: Khol de, Mehar.'),('8b','8C','Peeche hatta camera','Dono Amiyan: Mehar... Mehar...'),('feet','8D','Neeche se, pairon par (aakhri shot)','Mujhe ek Ami ne teesri baar bulaya. Phir nazar us ke paon par pari.')],'v2-page-3.png')
