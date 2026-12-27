import json,struct,io,numpy as np
from PIL import Image
d=open('in/w.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[20+n+8:]
# recolour only the iris (the blue pixels); white and pupil stay
im=np.array(Image.open('eye.png').convert('RGB')).astype(float)
lum=im@[.3,.59,.11]; blue=np.clip((im[...,2]-im[...,0]-4)/30,0,1)[...,None]
g=np.stack([lum*.55,lum*1.08,lum*.45],-1)
out=Image.fromarray(np.clip(im*(1-blue)+g*blue,0,255).astype(np.uint8));out.save('eye_green.png')
buf=io.BytesIO();out.save(buf,'PNG');png=buf.getvalue()
target=j['images'][j['textures'][3]['source']]['bufferView'];nb=bytearray()
for i,v in enumerate(j['bufferViews']):
    o=v.get('byteOffset',0);chunk=png if i==target else b[o:o+v['byteLength']]
    while len(nb)%4:nb.append(0)
    v['byteOffset']=len(nb);v['byteLength']=len(chunk);nb+=chunk
j['images'][j['textures'][3]['source']]['mimeType']='image/png'
j['buffers'][0]['byteLength']=len(nb)
while len(nb)%4:nb.append(0)
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open('women-green-eyes.glb','wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(nb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(nb),b'BIN\0')+nb)
