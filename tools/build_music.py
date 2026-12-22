# Three original quiet pieces played on recorded instruments (samples CC BY 3.0).
import numpy as np,glob,os,subprocess,re,sys
from scipy.signal import resample_poly,fftconvolve,butter,sosfilt
from fractions import Fraction
SR=44100;N='/home/claude/mu/npm/';rng=np.random.default_rng(7)
SEM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n):
    m=re.match(r'([A-G])([#sb]?)(-?\d)',n);return 12*(int(m[3])+1)+SEM[m[1]]+{'#':1,'s':1,'b':-1,'':0}[m[2]]
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    a=np.frombuffer(r,np.float32).reshape(-1,2).copy();e=np.abs(a).max(1);i=np.argmax(e>.02*e.max());return a[max(0,i-60):]
class Inst:
    def __init__(s,pat,lo=0,hi=127,gain=1,bad=()):
        s.f={};s.c={};s.g=gain
        for f in glob.glob(N+pat):
            b=os.path.basename(f)
            if ' ' in b:continue
            m=midi(b)
            if lo<=m<=hi:s.f[m]=f
        [s.f.pop(k,None) for k in bad];s.k=sorted(s.f)
    def note(s,m):
        if m in s.c:return s.c[m]
        k=min(s.k,key=lambda q:abs(q-m));a=load(s.f[k]);pk=np.sqrt((a[:SR]**2).mean())+1e-9;a=a/pk*.09
        if k!=m:
            r=Fraction(2**((k-m)/12)).limit_denominator(200);a=resample_poly(a,r.numerator,r.denominator,axis=0)
        s.c[m]=a;return a
def room(sec,dark,seed):
    g=np.random.default_rng(seed);t=np.arange(int(sec*SR))/SR;ir=g.standard_normal((len(t),2))*np.exp(-t*6.2/sec)[:,None];ir=sosfilt(butter(2,dark,'low',fs=SR,output='sos'),ir,axis=0);ir=sosfilt(butter(1,180,'high',fs=SR,output='sos'),ir,axis=0);ir[:int(.018*SR)]=0;return ir/np.sqrt((ir**2).sum(0))
class Song:
    def __init__(s,bpm,beats,tail=6):s.b=60/bpm;s.n=int((beats*s.b+tail)*SR);s.dry=np.zeros((s.n,2));s.wet=np.zeros((s.n,2))
    def play(s,ins,beat,note,dur,vel=.6,pan=0,wet=.35,att=0,rel=.25,human=.012,swell=False):
        m=midi(note) if isinstance(note,str) else note;a=ins.note(m);t=max(0,beat*s.b+rng.normal(0,human));i=int(t*SR);L=int((dur*s.b+rel)*SR);x=a[:L].copy();L=len(x);r=min(int(rel*SR),L);x[-r:]*=(np.cos(np.linspace(0,np.pi,r))*.5+.5)[:,None]
        if att:q=min(int(att*SR),L);x[:q]*=(np.sin(np.linspace(0,np.pi/2,q))**2)[:,None]
        if swell:x*=(.55+.45*np.sin(np.linspace(0,np.pi,L)))[:,None]
        x*=ins.g*vel*(1+rng.normal(0,.05))*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.3;e=min(s.n,i+L)
        if e>i:s.dry[i:e]+=x[:e-i]*(1-wet*.4);s.wet[i:e]+=x[:e-i]*wet
    def out(s,name,sec=2.6,dark=4200,top=9000):
        ir=room(sec,dark,3);w=np.stack([fftconvolve(s.wet[:,c],ir[:,c])[:s.n] for c in(0,1)],1);y=s.dry+w*1.15;y=sosfilt(butter(1,top,'low',fs=SR,output='sos'),y,axis=0);y=sosfilt(butter(2,45,'high',fs=SR,output='sos'),y,axis=0)
        f=int(3.5*SR);y[-f:]*=np.linspace(1,0,f)[:,None]**1.5;y=np.tanh(y/np.abs(y).max()*1.1)*.7;wav=f'/tmp/{name}.wav'
        import scipy.io.wavfile as W;W.write(wav,SR,(y*32767).astype(np.int16));o=f'/home/claude/mu/{name}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-af','loudnorm=I=-24:TP=-6:LRA=9','-ar','44100','-c:a','libmp3lame','-b:a','96k',o],check=True);print(name,round(s.n/SR,1),'s',os.path.getsize(o)//1024,'KB')
gtr=Inst('tonejs-instrument-guitar*/package/*.mp3',bad=(74,));harp=Inst('tonejs-instrument-harp*/package/*.mp3');cel=Inst('tonejs-instrument-cello*/package/*.mp3',bad=(40,56,70));bas=Inst('tonejs-instrument-contrabass*/package/*.mp3');flu=Inst('tonejs-instrument-flute*/package/*.mp3');pno=Inst('audio-samples*/package/audio/*.ogg')
# ---- 1. palm-wine guitar: thumb and finger picking, a second guitar answering in thirds
def palmwine():
    CH={'F':('F2','C3',['A3','C4','F4']),'Bb':('A#2','F3',['A#3','D4','F4']),'C7':('C3','G2',['A#3','E4','G4']),'Dm':('D3','A2',['A3','D4','F4'])}
    form=['F','Bb','C7','F','F','Bb','C7','F','Dm','Bb','C7','C7','F','Bb','C7','F']*2
    S=Song(92,len(form)*4+2)
    for b,c in enumerate(form):
        lo,alt,up=CH[c];B=b*4;v=.62 if b<len(form)-1 else .5
        S.play(gtr,B,lo,1.7,v,-.25);S.play(gtr,B+2,alt,1.6,v*.85,-.25)
        for k,(t,i) in enumerate([(.5,1),(1,2),(1.5,0),(2.5,2),(3,1),(3.5,2)]):
            if b==len(form)-1 and k>1:break
            S.play(gtr,B+t+(.05 if t%1 else 0),up[i],1.1,.36+.07*(k%3==1),-.25)
        if b>=4:S.play(bas,B,lo.replace('3','2') if lo[-1]=='3' else lo,1.8,.42,0,.15);S.play(bas,B+2.5,alt if alt[-1]=='2' else alt[:-1]+'2',1.2,.3,0,.15)
    sc=['F4','G4','A4','A#4','C5','D5','E5','F5','G5','A5'];ph={ # (beat, scale step, length)
     0:[(0.5,4,1),(1.5,3,.5),(2,2,1.5)],1:[(0,3,1),(1,4,.5),(1.5,5,1.8)],2:[(.5,4,.5),(1,3,.5),(1.5,2,.5),(2,1,1.7)],3:[(0,2,.5),(.5,1,.5),(1,0,2.5)],
     4:[(.5,7,1),(1.5,6,.5),(2,5,1.5)],5:[(0,5,.5),(.5,4,.5),(1,3,1),(2,5,1.7)],6:[(.5,4,1),(1.5,3,.5),(2,1,1.7)],7:[(0,0,3)]}
    for rep in(4,12,20,28):
        for k in range(8 if rep<28 else 4):
            b=rep+k
            if b>=31:break
            for t,i,l in ph[(k+(4 if rep in(12,28) else 0))%8]:
                if form[b]=='Dm' and i==1:i=2
                S.play(gtr,b*4+t,sc[i],l,.5,.35,.5);
                if i>=2:S.play(gtr,b*4+t+.01,sc[i-2],l,.32,.35,.5)
    S.out('palmwine',1.9,5200)
# ---- 2. quiet piano with a low cello
def piano():
    CH=[('D2',['F#3','A3','C#4','E4']),('B1',['F#3','A3','D4','E4']),('G1',['D3','B3','D4','F#4']),('A1',['E3','A3','B3','E4']),('F#1',['E3','A3','C#4','F#4']),('G1',['D3','B3','D4','A4']),('E2',['D3','G3','B3','F#4']),('A1',['E3','G3','B3','C#4'])]
    mel=[[(1,'A4',2),(3,'F#4',1)],[(0,'E4',1),(1,'F#4',3)],[(1,'B4',1),(2,'A4',2)],[(0,'E5',1.5),(1.5,'C#5',.5),(2,'B4',2)],[(1,'A4',1),(2,'C#5',2)],[(0,'D5',2),(2,'B4',1),(3,'A4',1)],[(0,'G4',2),(2,'F#4',2)],[(0,'E4',4)]]
    S=Song(58,8*4*3+4,8)
    for r in range(3):
        for b,(lo,up) in enumerate(CH):
            B=(r*8+b)*4;S.play(pno,B,lo,3.9,.5,-.1,.45,rel=.9)
            for k,n in enumerate(up):S.play(pno,B+.5+k*.5+(0 if r else .02*k),n,3.4-k*.5,.27+.03*k,-.12+.08*k,.5,rel=.9)
            if r!=2 or b%2:S.play(pno,B+3,up[1],.9,.2,0,.5,rel=.8)
            if r>=1:
                for t,n,l in mel[b]:S.play(pno,B+t,n if r==1 else n,l+.4,.46,.2,.55,rel=.9,human=.02)
            if r>=1:
                m=midi(lo);m+=12 if m<38 else 0;S.play(cel,B,m,4,.3,.1,.7,att=1.0,rel=1.3,swell=True)
                if r==2:S.play(cel,B,midi(up[1])-(12 if midi(up[1])>58 else 0),4,.18,.35,.7,att=1.2,rel=1.3,swell=True)
    B=96;[S.play(pno,B+i*.18,n,6,.34,0,.6,rel=2) for i,n in enumerate(['D2','A2','F#3','A3','E4','A4'])]
    S.out('piano',3.4,3600,8000)
# ---- 3. harp strings in the manner of a kora, a flute drifting above
def strings():
    S=Song(76,20*6+4,7);bassl=['F2','F2','A#1','C2','D2','A#1','G1','C2'];ost=[[0,4,7,4,9,7],[0,7,4,9,7,11],[0,4,9,7,4,7],[0,5,7,4,7,9]];sc=[midi(n) for n in['F3','G3','A3','A#3','C4','D4','E4','F4','G4','A4','A#4','C5','D5','E5','F5','G5','A5']]
    root=[0,0,3,4,5,3,1,4]
    for b in range(20):
        c=b%8 if b<19 else 0;B=b*6;S.play(harp,B,bassl[c],5,.5,-.1,.45,rel=.8);S.play(harp,B+3,midi(bassl[c])+(7 if c not in(6,) else 10),3,.34,-.1,.45,rel=.8)
        for k in range(12):
            if b>=19 and k>6:break
            d=[0,2,4,2,5,4,7,4,2,5,4,2][(k+b%3*2)%12];i=min(len(sc)-1,root[c]+d)
            S.play(harp,B+k*.5,sc[i],1.6,.3+.1*(k%3==0)-.03*(k%2),-.35+.06*(k%12),.5,rel=.6,human=.015)
        if b%4==3 and b<18:
            for k in range(6):S.play(harp,B+4.5+k*.22,sc[14-k],1.4,.26,.3,.55,rel=.7)
    F=[(4,[(0,'C5',4),(4,'D5',2)]),(5,[(0,'A4',5)]),(6,[(1,'G4',2),(3,'A4',1),(4,'A#4',2)]),(7,[(0,'G4',5)]),(8,[(0,'A4',3),(3,'C5',3)]),(9,[(0,'F5',5)]),(10,[(0,'D5',3),(3,'C5',3)]),(11,[(0,'G4',5)]),(13,[(0,'D5',4),(4,'C5',2)]),(14,[(0,'A#4',3),(3,'A4',3)]),(15,[(0,'G4',2),(2,'E4',4)]),(16,[(0,'F4',5)])]
    for b,ns in F:
        for t,n,l in ns:S.play(flu,b*6+t,n,l,.3,.25,.75,att=.12,rel=.7,human=.02)
    for b in range(4,20):
        c=b%8;m=midi(bassl[c])+12;S.play(cel,b*6,m if m<55 else m-12,6,.2,-.2,.7,att=1.3,rel=1.4,swell=True)
    S.out('strings',2.9,4600)
for f in(palmwine,piano,strings):
    if len(sys.argv)<2 or f.__name__ in sys.argv:f()
