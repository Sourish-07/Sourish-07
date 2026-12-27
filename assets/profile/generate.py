"""Generate the original profile graphics. Only needed for optional editing.
Requires Python, Pillow and NumPy. The generated files have no runtime dependencies.
"""
from pathlib import Path
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT=Path(__file__).resolve().parent
FONTDIR=Path(os.environ.get("WINDIR",r"C:\Windows"))/"Fonts"
def font(size,bold=False,mono=False):
    names=['consola.ttf','cour.ttf'] if mono else (['segoeuib.ttf','arialbd.ttf'] if bold else ['segoeui.ttf','arial.ttf'])
    for n in names:
        f=FONTDIR/n
        if f.exists(): return ImageFont.truetype(str(f),size)
    return ImageFont.load_default(size=size)
def blend(a,b,t):return tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def background(w,h,accent=(38,69,116),focus=(.75,.48)):
    yy,xx=np.mgrid[0:h,0:w]
    d=((xx/w-focus[0])/.47)**2+((yy/h-focus[1])/.76)**2
    z=np.exp(-2.4*d)[...,None]
    rgb=np.array([7,10,16])[None,None,:]+z*np.array(accent)[None,None,:]*.50
    return Image.fromarray(np.clip(rgb,0,255).astype('uint8'),'RGB')
def outline(draw,w,h):draw.rounded_rectangle((1,1,w-2,h-2),radius=18,outline=(49,62,81),width=1)
def stars(draw,w,h,seed=223):
    rng=random.Random(seed)
    for i in range(115):
        x=rng.uniform(w*.48,w-16);y=rng.uniform(14,h-15)
        c=rng.randint(31,77);draw.ellipse((x,y,x+1.2,y+1.2),fill=(c,c+8,c+18))
def ring(draw,cx,cy,r,tilt,color,width=1):
    pts=[(cx+r*math.cos(t)*math.cos(tilt)-r*.49*math.sin(t)*math.sin(tilt),cy+r*math.cos(t)*math.sin(tilt)+r*.49*math.sin(t)*math.cos(tilt)) for t in np.linspace(0,math.tau,180)]
    draw.line(pts,fill=color,width=width)
def geometry():
    # Three twisted, interwoven ribbon surfaces; original procedural geometry.
    verts=[];quads=[]
    N=96;M=10
    for k in range(3):
        phase=k*math.tau/3
        u=np.linspace(0,math.tau,N+1);v=np.linspace(-1,1,M+1)
        U,V=np.meshgrid(u,v,indexing='ij')
        a=U+phase;theta=1.50*U+phase+.20*V*V
        R=1.36+.22*np.cos(3*U+phase); c=V*.48*(.65+.35*np.cos(2*U+phase)**2)
        radial=R+c*np.cos(theta)
        xyz=np.stack([radial*np.cos(a),radial*np.sin(a),.43*np.sin(2*U+phase)+c*np.sin(theta)],axis=-1)
        start=len(verts);verts.extend(xyz.reshape(-1,3))
        for i in range(N):
            for j in range(M):
                p=start+i*(M+1)+j;q=p+M+1;quads.append((p,q,q+1,p+1))
    return np.array(verts),np.array(quads)
V,Q=geometry()
def sculpture(img,angle,center,scale,accent=(119,171,234)):
    d=ImageDraw.Draw(img)
    ax=.25;ay=angle
    RX=np.array([[1,0,0],[0,math.cos(ax),-math.sin(ax)],[0,math.sin(ax),math.cos(ax)]])
    RY=np.array([[math.cos(ay),0,math.sin(ay)],[0,1,0],[-math.sin(ay),0,math.cos(ay)]])
    AZ=.20;RZ=np.array([[math.cos(AZ),-math.sin(AZ),0],[math.sin(AZ),math.cos(AZ),0],[0,0,1]])
    R=RZ@RY@RX;p=V@R.T
    f=6/(6-p[:,2]);xy=np.stack((center[0]+p[:,0]*f*scale, center[1]-p[:,1]*f*scale),axis=-1)
    faces=p[Q];normal=np.cross(faces[:,1]-faces[:,0],faces[:,3]-faces[:,0]);normal/=np.maximum(np.linalg.norm(normal,axis=1)[:,None],1e-6)
    light=np.array([-.5,.64,.59]); light/=np.linalg.norm(light); key=np.abs(normal@light)
    viewer=np.array([0,0,1]); spec=np.abs(normal@np.array([-.18,.42,.89]))**15
    rim=(1-np.abs(normal@viewer))**2
    for i in np.argsort(faces[:,:,2].mean(axis=1)):
        t=.17+.58*key[i]+.21*rim[i]
        col=np.clip(np.array(accent)*t+spec[i]*140+np.array([7,10,17]),0,255).astype('uint8')
        d.polygon([tuple(x) for x in xy[Q[i]]],fill=tuple(col))
def hero():
    w,h=1080,386;frames=[];base=background(w,h,(29,61,112),(.76,.5)); draw=ImageDraw.Draw(base);stars(draw,w,h)
    for y in (32,h-31):draw.line((30,y,w-30,y),fill=(28,40,58),width=1)
    # Typography is static for clear reading, while the original sculpture rotates.
    draw.text((38,55),'SOURISH',font=font(66,True),fill=(238,244,255),stroke_width=0)
    draw.text((38,116),'MUDUMBY',font=font(66,True),fill=(238,244,255))
    draw.text((38,177),'VENUGOPAL',font=font(66,True),fill=(238,244,255))
    draw.text((42,265),'COMPUTER SCIENCE + MATHEMATICS',font=font(17,True),fill=(169,198,239))
    draw.text((42,295),'Engineering  /  Research  /  Open source',font=font(17),fill=(167,179,200))
    outline(draw,w,h)
    for frame in range(48):
        a=frame/48*math.tau
        im=base.copy();d=ImageDraw.Draw(im)
        for i in range(3):ring(d,820,190,153+i*11, .45+i*.68+a*.16,(46+i*7,63+i*8,84+i*10))
        # central reflective core
        for r in range(27,0,-1):
            t=1-r/27;col=blend((54,80,119),(186,214,250),t)
            d.ellipse((820-r,190-r,820+r,190+r),fill=col)
        sculpture(im,a+.35,(820,190),80)
        d=ImageDraw.Draw(im);d.text((w-263,h-28),'COMPUTATIONAL EXPLORATION',font=font(10,mono=True),fill=(128,158,201))
        frames.append(im)
    # Global palette avoids animated background color flicker.
    pal=frames[0].quantize(colors=224)
    frames=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in frames]
    frames[0].save(OUT/'hero.gif',save_all=True,append_images=frames[1:],duration=85,loop=0,optimize=True,disposal=1)
def card(filename,title,kicker,sub,accent,diagram):
    w,h=540,220;im=background(w,h,accent,(.86,.45));d=ImageDraw.Draw(im);outline(d,w,h)
    d.text((24,24),kicker.upper(),font=font(12,True,True),fill=blend(accent,(220,234,255),.55))
    d.text((24,62),title,font=font(32,True),fill=(235,241,252))
    d.text((24,111),sub,font=font(15),fill=(169,184,208))
    d.line((24,181,515,181),fill=(49,62,81),width=1)
    d.text((24,189),'EXPLORE',font=font(11,True,True),fill=(175,201,239))
    d.line((493,199,511,189),fill=(199,219,247),width=2);d.line((500,189,511,189,511,200),fill=(199,219,247),width=2)
    diagram(d,accent)
    im.save(OUT/filename,optimize=True)
def grid(d,a):
    for x in range(367,512,25):
        for y in range(35,151,25):
            d.rounded_rectangle((x,y,x+16,y+16),radius=3,fill=blend((18,25,37),a,.35),outline=blend(a,(206,227,255),.45))
    for x,y in [(392,60),(442,85),(492,110)]:
        d.rounded_rectangle((x,y,x+16,y+16),radius=3,fill=blend(a,(239,247,255),.4))
def graph(d,a):
    for i in range(6):
        d.line((363,35+i*24,511,35+i*24),fill=(42,53,74),width=1)
    for i in range(7):
        d.line((365+i*24,32,365+i*24,157),fill=(42,53,74),width=1)
    pts=[(365,139),(389,111),(413,124),(437,72),(461,94),(485,51),(509,43)]
    d.line(pts,fill=blend(a,(239,241,255),.48),width=3,joint='curve')
    for x,y in pts:d.ellipse((x-3,y-3,x+3,y+3),fill=(222,237,255))
def network(d,a):
    pts=[(367,110),(408,39),(449,75),(505,43),(496,139),(427,150)]
    for i,j in [(0,1),(0,5),(1,2),(2,3),(2,4),(2,5),(4,5),(3,4)]:d.line((*pts[i],*pts[j]),fill=blend(a,(199,214,239),.35),width=2)
    for i,(x,y) in enumerate(pts):d.ellipse((x-6,y-6,x+6,y+6),fill=blend(a,(239,241,255),.5),outline=(226,238,255))
def branches(d,a):
    d.line((380,150,380,35),fill=(118,168,177),width=3)
    d.line((380,122,438,87,438,36),fill=blend(a,(220,244,245),.35),width=3)
    d.line((438,114,494,76,494,35),fill=blend(a,(220,244,245),.35),width=3)
    for x,y in [(380,35),(380,89),(380,150),(438,36),(438,87),(494,35),(494,76)]:
        d.ellipse((x-6,y-6,x+6,y+6),fill=(7,16,23),outline=blend(a,(220,244,245),.55),width=2)
def signal():
    w,h=1080,102;frames=[];base=background(w,h,(40,65,106),(.5,.5));d=ImageDraw.Draw(base);outline(d,w,h)
    d.text((28,16),'BUILD',font=font(14,True,True),fill=(185,211,247))
    d.text((w//2-33,16),'TEST',font=font(14,True,True),fill=(185,211,247))
    d.text((w-99,16),'ITERATE',font=font(14,True,True),fill=(185,211,247))
    for frame in range(30):
        im=base.copy();d=ImageDraw.Draw(im);phase=frame/30*math.tau
        for i in range(3):
            pts=[(x,66+math.sin(x/52+phase+i*.7)*(.9+i*.9+9*math.sin(math.pi*x/w)**2)) for x in range(27,w-27,4)]
            d.line(pts,fill=blend((28,51,79),(139,191,246),(.33+i*.22)),width=1 if i<2 else 2)
        frames.append(im)
    palette=frames[0].quantize(colors=128)
    frames=[x.quantize(palette=palette,dither=Image.Dither.NONE) for x in frames]
    frames[0].save(OUT/'signal.gif',save_all=True,append_images=frames[1:],duration=90,loop=0,optimize=True,disposal=1)
if __name__=='__main__':
    hero()
    card('systems.png','Engineering','Systems','Asynchronous job queue',(64,108,169),grid)
    card('research.png','Research','Methods & evidence','Rank-based diagnostics',(101,76,141),graph)
    card('hackathons.png','Hackathons','Building together','Six collaborative projects',(145,79,67),network)
    card('opensource.png','Open source','Upstream contributions','Microsoft Qlib',(51,125,112),branches)
    signal()
