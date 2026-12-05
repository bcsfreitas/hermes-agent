(()=>{const r2=v=>+v.toFixed(2);const out=[];let idc=0;
const walk=(el,depth,parent)=>{const cs=getComputedStyle(el);const r=el.getBoundingClientRect();
 if(cs.display==='none'||cs.visibility==='hidden') return;
 const vis=r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth;
 const id=++idc; const tag=el.tagName.toLowerCase();
 const n={id,p:parent,d:depth,tag,cls:(typeof el.className==='string'?el.className:(el.getAttribute('class')||'')).slice(0,120),x:r2(r.left),y:r2(r.top),w:r2(r.width),h:r2(r.height),vis,
  bg:cs.backgroundColor,bgi:cs.backgroundImage!=='none'?cs.backgroundImage.slice(0,300):'',color:cs.color,op:cs.opacity,rad:cs.borderRadius,
  bd:[cs.borderTopWidth,cs.borderRightWidth,cs.borderBottomWidth,cs.borderLeftWidth].join(' ')+'|'+cs.borderTopColor+'|'+cs.borderTopStyle,
  sh:cs.boxShadow!=='none'?cs.boxShadow:'',font:cs.fontWeight+' '+cs.fontSize+'/'+cs.lineHeight+' '+cs.fontFamily.split(',')[0],ls:cs.letterSpacing,
  ov:cs.overflow, mask:cs.maskImage!=='none'?cs.maskImage.slice(0,200):'', aria:el.getAttribute('aria-label')||'', bgpos:cs.backgroundPosition, bgsize:cs.backgroundSize, blend:cs.mixBlendMode};
 const b=getComputedStyle(el,'::before'); if(b.content&&b.content!=='none'&&b.content!=='normal') n.before=b.content+'|'+b.fontFamily.split(',')[0]+'|'+b.color+'|'+b.fontSize;
 if(tag==='svg'){n.svg=el.outerHTML.slice(0,4000);out.push(n);return}
 if(tag==='img'){n.src=el.src.slice(0,60);}
 const texts=[];for(const c of el.childNodes){if(c.nodeType===3&&c.textContent.trim()){const rg=document.createRange();rg.selectNodeContents(c);const rs=[...rg.getClientRects()].map(q=>[r2(q.left),r2(q.top),r2(q.width),r2(q.height)]);texts.push({t:c.textContent.slice(0,500),rs})}}
 if(texts.length)n.texts=texts;
 out.push(n);
 for(const c of el.children) walk(c,depth+1,id);
};
walk(document.body,0,0);return JSON.stringify({w:innerWidth,h:innerHeight,nodes:out})})()