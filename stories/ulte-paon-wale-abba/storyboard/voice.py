# Urdu voices (Piper "fasih", MIT) for the first part; each character is the same voice reshaped. Sound effects from the owner's zip.
import sys,json,subprocess,os,shutil,numpy as np,soundfile as sf
sys.path.insert(0,'.');from story2 import S
m='model/vits-piper-ur_PK-fasih-medium/'
from piper import PiperVoice
import wave
tts=PiperVoice.load(m+'ur_PK-fasih-medium.onnx',config_path=m+'ur_PK-fasih-medium.onnx.json')
# speaker: (pitch factor, speed)
V={'M':(1.34,.95),'A':(1.28,.9),'L':(1.55,1.0),'B':(.88,.85),'C':(1.18,.72),'O':(.86,.82)}
SR=48000;parts=[];t=.6;cues=[];starts=[]
def say(who,text):
    w=wave.open('/tmp/l.wav','wb');tts.synthesize_wav(text,w);w.close();p,s=V[who]
    af=f'aresample={SR},asetrate={int(SR*p)},aresample={SR},atempo={s/p:.4f}'
    if who=='O':af+=',lowpass=f=1800,aecho=0.8:0.6:90:0.35'
    if who=='C':af+=',aecho=0.8:0.7:60|130:0.5|0.3'
    raw=subprocess.run(['ffmpeg','-v','error','-i','/tmp/l.wav','-af',af,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32)
for title,shots,lines in S[:2]:
    for who,text in lines:
        x=say(who,text);starts.append((round(t,2),who,text));parts.append((t,x));t+=len(x)/SR+(.55 if who=='O' else .28)
dur=t+1.2;vo=np.zeros(int(dur*SR),np.float32)
for a,x in parts:i=int(a*SR);vo[i:i+len(x)]+=x
vo*=.8/np.abs(vo).max()
os.makedirs('proj/data',exist_ok=True);os.chdir('proj')
sf.write('data/voice.wav',vo,SR,subtype='PCM_16')
env=[float(np.abs(vo[i:i+1600]).max()) for i in range(0,len(vo),1600)]
cue=lambda ty,at,g=1.0,ln=None:cues.append({'type':ty,'t':at,'gain':g,**({'len':ln} if ln else {})})
cue('rain',0,.6,dur);cue('wind',0,.5,dur);cue('heart',0,.8,starts[5][0])
for at,w,_ in starts[1:5]:
    if w=='O':cue('knock',at-.35,.5)
cue('sting',starts[6][0]-.25,.7);cue('thunder',starts[6][0],.6);cue('payal',starts[11][0],.8);cue('boom',starts[-1][0],.8)
json.dump({'duration':dur,'env':env},open('data/timeline.json','w'));json.dump({'cues':cues},open('data/cues.json','w'))
json.dump({'music':'dread','tension':[[0,.6],[6,.3],[dur,.8]]},open('script.json','w'))
subprocess.run(['python3','/home/claude/ref_zip/anuverse-horror-reels/template/engine/mix.py'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','data/mix.wav','-b:a','128k','../opening-voice-test.mp3'],check=True)
print(round(dur,1),'seconds')
