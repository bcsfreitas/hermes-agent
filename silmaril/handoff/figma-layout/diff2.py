
import sys
from PIL import Image
import numpy as np
D=r"C:/Vaults/Personal/apps/silmaril/.scratch/figma-layout/"
fig=sys.argv[1]; tag=sys.argv[2]
a=Image.open(D+"ref.png").convert("RGB"); b=Image.open(D+fig).convert("RGB")
A=np.asarray(a).astype(int); B=np.asarray(b).astype(int)
d=np.abs(A-B).max(axis=2)
print("all >16:%.2f >48:%.2f"%((d>16).mean()*100,(d>48).mean()*100))
regions={"rail":(0,0,80,1330),"sidebar":(80,0,422,1330),"main":(422,0,2560,1330),"status":(0,1330,2560,1368)}
for k,(x0,y0,x1,y1) in regions.items():
    s=d[y0:y1,x0:x1]; print(k, "%.2f %.2f"%((s>16).mean()*100,(s>48).mean()*100))
# grid of hot cells 64px
H,W=d.shape; cells=[]
for y in range(0,H,64):
    for x in range(0,W,64):
        v=(d[y:y+64,x:x+64]>48).mean()
        if v>0.04: cells.append((round(v*100),x,y))
cells.sort(reverse=True); print("hot cells:",cells[:40])
Image.fromarray(((d>48)*255).astype(np.uint8)).save(D+"diff_"+tag+".png")
