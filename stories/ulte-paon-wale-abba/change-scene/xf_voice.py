# Scene: Abba changes into the snake churail. Urdu voices (Piper "fasih") + synthesised effects.
import json,subprocess,os,wave,numpy as np,soundfile as sf
from piper import PiperVoice
m='model/vits-piper-ur_PK-fasih-medium/';tts=PiperVoice.load(m+'ur_PK-fasih-medium.onnx',config_path=m+'ur_PK-fasih-medium.onnx.json');SR=48000
# (speaker, line, pause after)
S=[('M','ابا... آپ کے پاؤں الٹے ہیں۔',.7),('B','دیکھ لیے، بیٹی؟',.6),('B','دو مہینے تو نے ابا کا انتظار کیا۔ دروازہ بھی خود کھولا۔',.5),('M','آپ... ابا نہیں ہیں۔',1.0),('B','نہیں۔',2.6),
   ('C','تیرے ابا کا چہرہ... بس ادھار لیا تھا۔',.5),('C','اب میرا اصلی چہرہ دیکھ۔',1.6),('M','امی...!',.6),('C','بلا اپنی ماں کو۔ اور پوچھ اس سے... اس کی ہتھیلی پر دانت کس کے ہیں۔',1.3),('C','میرے۔',2.2)]
def ff(x,af):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
def pit(p,s):return f'asetrate={int(SR*p)},aresample={SR},atempo={s/p:.4f}'
def say(who,text):
    w=wave.open('/tmp/l.wav','wb');tts.synthesize_wav(text,w);w.close()
    x=ff(sf.read('/tmp/l.wav')[0],'anull') if False else np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/tmp/l.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32)
    if who=='M':return ff(x,pit(1.34,.95))
    if who=='B':return ff(x,pit(.86,.82))
    hi=ff(x,pit(1.12,.74));lo=ff(x,pit(.62,.74));n=max(len(hi),len(lo));y=np.zeros(n);y[:len(hi)]+=hi*.85;y[:len(lo)]+=lo*.7   # two throats at once
    return ff(np.r_[y,np.zeros(SR//2)],'aecho=0.8:0.75:55|140:0.45|0.3,tremolo=f=7:d=0.25')
t=.8;parts=[];lines=[]
for who,text,gap in S:
    x=say(who,text);lines.append({'who':who,'t0':round(t,2),'t1':round(t+len(x)/SR-(.5 if who=='C' else 0),2),'text':text});parts.append((t,x));t+=len(x)/SR+gap-(.5 if who=='C' else 0)
dur=round(t+.3,2);vo=np.zeros(int(dur*SR),np.float32)
for a,x in parts:i=int(a*SR);x=x[:len(vo)-i];vo[i:i+len(x)]+=x
vo*=.85/np.abs(vo).max();os.makedirs('xf/data',exist_ok=True);os.chdir('xf');sf.write('data/voice.wav',vo,SR,subtype='PCM_16')
L=lines;change=L[4]['t1']+.3;cues=[]
def cue(ty,at,g=1.0,ln=None):cues.append({'type':ty,'t':round(at,2),'gain':g,**({'len':ln} if ln else {})})
cue('rain',0,.45,dur);cue('wind',0,.55,dur);cue('heart',0,1,change);cue('breath',L[1]['t0']-.5,.6);cue('creak',L[3]['t1']+.2,.8)
cue('riser',change,1.0,L[5]['t0']-change);cue('crack',change+.15,1);cue('crack',change+.8,1);cue('thunder',change+1.2,.8);cue('growl',L[5]['t0']-.3,.9)
cue('scream',L[6]['t1']+.1,.8);cue('boom',L[6]['t1']+.1,.9);cue('whisper',L[8]['t0']-.3,.8);cue('sting',L[9]['t0']-.15,.8);cue('boom',dur-1.1,1)
json.dump({'duration':dur,'env':[float(np.abs(vo[i:i+1600]).max()) for i in range(0,len(vo),1600)]},open('data/timeline.json','w'));json.dump({'cues':cues},open('data/cues.json','w'))
json.dump({'music':'dread','tension':[[0,.4],[change,.7],[dur,1]]},open('script.json','w'))
subprocess.run(['python3','/home/claude/ref_zip/anuverse-horror-reels/template/engine/mix.py'],check=True)
env=[round(float(np.abs(vo[int(i*SR/15):int((i+1)*SR/15)]).max()) if int(i*SR/15)<len(vo) else 0,3) for i in range(int(dur*15))]
json.dump({'dur':dur,'change':change,'lines':lines,'env':env},open('/home/claude/sb/xf.json','w'),ensure_ascii=False)
for l in lines:print(l['who'],l['t0'],l['t1'])
print('dur',dur,'change',change)
