import math,struct,wave,sys,os,random
from PIL import Image
out=sys.argv[1]; SR=48000
def f(m): return 440*2**((m-69)/12)
def write(name,evs,dur):
    x=[random.gauss(0,.0008) for _ in range(int(dur*SR))]
    for t,ms,d in evs:
        i0=int(t*SR)
        for m in ms:
            for i in range(int(d*SR)):
                if i0+i>=len(x): break
                tt=i/SR; a=min(1,tt/.004)*math.exp(-tt*2.6)*(1 if i<(d-.03)*SR else max(0,(d*SR-i)/(.03*SR)))
                w=2*math.pi*f(m)*tt; x[i0+i]+=.16*a*(math.sin(w)+.5*math.sin(2*w)+.25*math.sin(3*w)+.12*math.sin(4*w))
    w=wave.open(os.path.join(out,name),'wb'); w.setparams((1,2,SR,0,'NONE','')); w.writeframes(b''.join(struct.pack('<h',int(max(-1,min(1,v))*32000)) for v in x)); w.close()
# wrong note first (F4), then the right ones, looping
write('guided.wav',[(1.0+i*.9,[m],.6) for i,m in enumerate([65,60,62,64,62,60])],8)
write('chords.wav',[(1+i*1.4,c,1.1) for i,c in enumerate([[60,64,67],[65,69,72],[67,71,74]])],6)
im=Image.open(os.path.join(out,'hands.jpg')).convert('RGB'); W,H=640,480; r=min(W/im.width,H/im.height); q=im.resize((int(im.width*r),int(im.height*r))); c=Image.new('RGB',(W,H),(120,110,100)); c.paste(q,((W-q.width)//2,(H-q.height)//2)); c.save(os.path.join(out,'cam.jpg'))
with open(os.path.join(out,'cam.mjpeg'),'wb') as g:
    b=open(os.path.join(out,'cam.jpg'),'rb').read()
    for _ in range(20): g.write(b)
