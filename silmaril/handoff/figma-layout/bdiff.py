
import sys
from PIL import Image, ImageFilter
import numpy as np
D=r"C:/Vaults/Personal/apps/silmaril/.scratch/figma-layout/"
fig=sys.argv[1]; tag=sys.argv[2]
a=Image.open(D+"ref.png").convert("RGB"); b=Image.open(D+fig).convert("RGB")
A=np.asarray(a.filter(ImageFilter.GaussianBlur(2))).astype(int); B=np.asarray(b.filter(ImageFilter.GaussianBlur(2))).astype(int)
d=np.abs(A-B).max(axis=2)
print("blurred all >12:%.3f >24:%.3f"%((d>12).mean()*100,(d>24).mean()*100))
regions={"rail":(0,0,80,1330),"sidebar":(80,0,422,1330),"main":(422,0,2560,1330),"status":(0,1330,2560,1368)}
for k,(x0,y0,x1,y1) in regions.items():
    s=d[y0:y1,x0:x1]; print(k, "%.3f %.3f"%((s>12).mean()*100,(s>24).mean()*100))
H,W=d.shape; cells=[]
for y in range(0,H,32):
    for x in range(0,W,32):
        v=(d[y:y+32,x:x+32]>24).mean()
        if v>0.05: cells.append((round(v*100),x,y))
cells.sort(reverse=True); print("hot:",cells[:40])
Image.fromarray(((d>24)*255).astype(np.uint8)).save(D+"bdiff_"+tag+".png")
