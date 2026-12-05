
import sys
from PIL import Image
D=r"C:/Vaults/Personal/apps/silmaril/.scratch/figma-layout/"
fig=sys.argv[1]; x0,y0,x1,y1=map(int,sys.argv[2:6]); out=sys.argv[6]; z=int(sys.argv[7]) if len(sys.argv)>7 else 1
a=Image.open(D+"ref.png").convert("RGB").crop((x0,y0,x1,y1)); b=Image.open(D+fig).convert("RGB").crop((x0,y0,x1,y1))
w,h=a.size
im=Image.new("RGB",(w,h*2+6),(255,0,0)); im.paste(a,(0,0)); im.paste(b,(0,h+6))
if z>1: im=im.resize((im.width*z,im.height*z),Image.NEAREST)
im.save(D+out)
