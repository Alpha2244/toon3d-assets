# Change scene, take 2: the same Urdu TTS voice, acted with Praat (pitch contour, tremble, stutter) plus gasps, sobs, scream.
import json,subprocess,os,wave,numpy as np,soundfile as sf,parselmouth
from parselmouth.praat import call
from piper import PiperVoice
m='model/vits-piper-ur_PK-fasih-medium/';tts=PiperVoice.load(m+'ur_PK-fasih-medium.onnx',config_path=m+'ur_PK-fasih-medium.onnx.json');SR=48000
rng=np.random.default_rng(4)
def ff(x,af):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-f','f32le','-'],input=np.asarray(x,np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).astype(np.float64)
def raw(text):
    w=wave.open('/tmp/l.wav','wb');tts.synthesize_wav(text,w);w.close()
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/tmp/l.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
    on=np.where(np.abs(x)>.02)[0];return x[max(0,on[0]-400):on[-1]+1500]
# mood: formant, median Hz, range, speed, tremble, contour [(position 0..1, pitch factor)], gain
MOODS={
 'whisper_fear':(1.13,285,1.5,.86,.05,[(0,.95),(.6,1),(1,1.18)],.55),
 'scared_ask':  (1.13,315,1.8,.98,.06,[(0,1),(.55,.98),(.8,1.15),(1,1.45)],.85),
 'cry_shout':   (1.12,350,1.9,1.08,.08,[(0,1.15),(.3,1.25),(1,.85)],1.0),
 'scream_call': (1.12,430,1.6,.95,.05,[(0,.9),(.4,1.3),(1,1.05)],1.15),
 'sob':         (1.13,300,1.6,.76,.11,[(0,1.15),(1,.78)],.6),
 'calm_evil':   (.90,118,1.35,.80,.0,[(0,1.08),(.7,.95),(1,.82)],.85),
 'mock':        (.90,135,1.9,.86,.0,[(0,.9),(.6,1.2),(1,1.35)],.9),
 'demon':       (.95,205,1.8,.78,.03,[(0,1.1),(.5,1),(1,.72)],1.0),
 'demon_rage':  (.95,250,2.0,.9,.04,[(0,1),(.6,1.25),(1,.85)],1.2)}
def act(x,mood):
    formant,med,rng_,speed,trem,contour,gain=MOODS[mood]
    s=parselmouth.Sound(x,SR)
    s=call(s,'Change gender',75,600,formant,med,rng_,1/speed)
    man=call(s,'To Manipulation',.01,75,700);pt=call(man,'Extract pitch tier');n=call(pt,'Get number of points');d=s.duration
    pts=[(call(pt,'Get time from index',i),call(pt,'Get value at index',i)) for i in range(1,n+1)]
    new=call('Create PitchTier','p',0,d)
    for t,f in pts:
        k=np.interp(t/d,*zip(*contour));call(new,'Add point',t,float(f*k*(1+trem*np.sin(2*np.pi*7.5*t))))
    call([new,man],'Replace pitch tier');y=call(man,'Get resynthesis (overlap-add)').values[0].copy()
    if trem:y*=1-trem*2.2*(.5+.5*np.sin(2*np.pi*7.5*np.arange(len(y))/SR+1))
    y*=gain*.6/max(1e-3,np.percentile(np.abs(y),99.5))
    return y
def gasp(d=.45,g=.22,inward=True):
    n=int(d*SR);z=rng.standard_normal(n);z=ff(z,'highpass=f=700,lowpass=f=3800');u=np.linspace(0,1,len(z))
    env=(u**1.6*(1-u)**.3 if inward else u**.3*(1-u)**1.6);return z*env/np.abs(z*env).max()*g
def stutter(y,k=.13,gap=.09):
    a=y[:int(k*SR)].copy();a[-600:]*=np.linspace(1,0,600);return np.r_[a,np.zeros(int(gap*SR)),y]
def scream(d=1.3):
    t=np.arange(int(d*SR))/SR;f=np.interp(t/d,[0,.12,.6,1],[500,930,860,520])*(1+.045*np.sin(2*np.pi*9*t)+.02*rng.standard_normal(len(t)).cumsum()/np.sqrt(len(t)))
    ph=np.cumsum(f)/SR;src=(2*(ph%1)-1)+.45*rng.standard_normal(len(t))
    y=sum(w*ff(src,f'bandpass=f={c}:width_type=h:w={bw}')[:len(t)] for c,bw,w in[(1050,250,1.0),(1500,300,.8),(3100,500,.55)])
    env=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.25);y*=env;return ff(y/np.abs(y).max()*.75,'aecho=0.8:0.6:45:0.25')
def laugh(base='demon',n=5):
    one=act(raw('ہا'),base);out=[]
    for i in range(n):
        s=call(parselmouth.Sound(one,SR),'Change gender',75,600,1.0,330-i*32,1.0,.72).values[0];out+=[s*(1-i*.11),np.zeros(int(.06*SR))]
    return np.concatenate(out)
def monster(y):
    lo=call(parselmouth.Sound(y,SR),'Change gender',60,600,.82,115,1.4,1.0).values[0]
    n=min(len(lo),len(y));z=y[:n]*.8+lo[:n]*.75;return ff(np.r_[z,np.zeros(SR//3)],'aecho=0.8:0.7:55|140:0.4|0.25')
def seq(*p):return np.concatenate([np.zeros(int(v*SR)) if isinstance(v,float) else v for v in p])
M=lambda t,mood:act(raw(t),mood)
# key, speaker, sound, seconds after it, subtitle
S=[
 ('q','M',seq(gasp(),.15,stutter(M('ابا...؟','whisper_fear')),.45,gasp(.3,.16),M('آپ کے پاؤں...','whisper_fear'),.3,stutter(M('الٹے کیوں ہیں؟','scared_ask'),.11)),.7,"A... Abba...?  Aap ke paon...\\Nulte kyun hain?!"),
 ('saw','B',seq(M('دیکھ لیے؟','mock'),.55,M('بیٹی۔','calm_evil')),.35,"Dekh liye?... Beti."),
 ('wait','B',seq(M('دو مہینے تو نے ابا کا انتظار کیا۔','calm_evil'),.4,M('دروازہ بھی... خود کھولا۔','mock')),.4,"Do mahine tu ne abba ka intezar kiya.\\NDarwaza bhi... khud khola."),
 ('no','M',seq(gasp(.35,.25),M('نہیں...','sob'),.2,M('نہیں! آپ میرے ابا نہیں ہیں!','cry_shout'),.1,gasp(.4,.2)),.6,"Nahi... NAHI!\\NAap mere abba nahi hain!"),
 ('nah','B',seq(M('نہیں۔','calm_evil'),.45,laugh('calm_evil',4)),.2,"Nahi."),
 ('turn','M',seq(gasp(.5,.35),scream(1.35),.1,gasp(.35,.25,False)),1.0,""),
 ('face','C',monster(M('تیرے ابا کا چہرہ... بس ادھار لیا تھا۔','demon')),.1,"Tere abba ka chehra...\\Nbas udhaar liya tha."),
 ('real','C',seq(monster(M('اب میرا اصلی چہرہ دیکھ!','demon_rage')),monster(laugh('demon',6))),.1,"Ab mera asli chehra dekh!"),
 ('ammi','M',seq(gasp(.3,.3),M('امی!','scream_call'),.25,M('امی مجھے بچاؤ!','scream_call'),.15,gasp(.35,.25),gasp(.3,.2,False)),.4,"AMMI!... Ammi mujhe bachao!"),
 ('mom','C',monster(seq(M('بلا اپنی ماں کو۔','demon'),.5,M('اور پوچھ اس سے... اس کی ہتھیلی پر دانت کس کے ہیں۔','demon'))),.1,"Bula apni maa ko. Aur pooch us se...\\Nus ki hatheli par daant kis ke hain."),
 ('beg','M',seq(gasp(.35,.22),M('نہیں...','sob'),.2,stutter(M('میرے پاس مت آؤ...','sob'),.12),.1,gasp(.4,.22),M('خدا کے لیے...','sob')),.6,"Nahi... mere paas mat aao...\\NKhuda ke liye..."),
 ('mine','C',monster(M('میرے۔','demon')),.5,"Mere."),
 ('end','M',scream(1.1),1.0,"")]
t=1.6;beats={};parts=[];lines=[]
for key,who,x,gap,sub in S:
    a,b=t,t+len(x)/SR;beats[key]=[round(a,2),round(b,2)];parts.append((a,x,who));lines.append({'key':key,'who':who,'t0':round(a,2),'t1':round(b,2),'sub':sub});t=b+gap
dur=round(t,2);vo=np.zeros(int(dur*SR),np.float32);own={w:np.zeros(int(dur*SR),np.float32) for w in 'MBC'}
for a,x,who in parts:
    i=int(a*SR);x=x[:len(vo)-i];vo[i:i+len(x)]+=x.astype(np.float32);own[who][i:i+len(x)]+=x.astype(np.float32)
g=.92/np.abs(vo).max();vo*=g;os.makedirs('xf2/data',exist_ok=True);os.chdir('xf2');sf.write('data/voice.wav',vo,SR,subtype='PCM_16')
B=lambda k:beats[k];change=B('turn')[0];cues=[]
def cue(ty,at,g=1.0,ln=None):cues.append({'type':ty,'t':round(at,2),'gain':g,**({'len':ln} if ln else {})})
cue('rain',0,.4,dur);cue('wind',0,.55,dur);cue('heart',0,1.2,B('face')[0]);cue('sting',.15,.7);cue('breath',B('saw')[1],.7);cue('thunder',B('saw')[0]-.2,.7)
cue('creak',B('wait')[1],.9);cue('knock',B('no')[1]+.1,.7);cue('riser',B('nah')[0],1.0,change-B('nah')[0]+.5);cue('boom',change,1);cue('crack',change+.3,1);cue('crack',change+1.0,1);cue('thunder',change+1.3,.9)
cue('growl',B('face')[0]-.5,1);cue('sting',B('real')[1]-1.2,.8);cue('boom',B('ammi')[0]-.15,.8);cue('heart',B('ammi')[0],1.4,dur-B('ammi')[0]-1);cue('whisper',B('mom')[0]-.5,.9);cue('payal',B('beg')[0],.6);cue('riser',B('beg')[0],.8,B('mine')[0]-B('beg')[0]);cue('boom',B('end')[0],1.1);cue('sting',B('end')[0],1)
json.dump({'duration':dur,'env':[float(np.abs(vo[i:i+1600]).max()) for i in range(0,len(vo),1600)]},open('data/timeline.json','w'));json.dump({'cues':cues},open('data/cues.json','w'))
json.dump({'music':'dread','tension':[[0,.6],[change,.9],[dur,1]]},open('script.json','w'))
subprocess.run(['python3','/home/claude/ref_zip/anuverse-horror-reels/template/engine/mix.py'],check=True)
env=lambda v:[round(min(1,float(np.abs(v[int(i*SR/15):int((i+1)*SR/15)]*g).max(initial=0))),3) for i in range(int(dur*15))]
json.dump({'dur':dur,'change':change,'beats':beats,'lines':lines,'env':{w:env(v) for w,v in own.items()}},open('/home/claude/sb/xf2.json','w'),ensure_ascii=False)
for k,v in beats.items():print(k,v)
print('dur',dur)
