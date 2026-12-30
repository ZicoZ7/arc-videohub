import * as T from 'three';
const cache=new Map(),TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const rng=i=>{let x=Math.sin(i*93.173+19.31)*43758.54;return x-Math.floor(x)};
function dataTexture(a,w,h,color,repeat){const t=new T.DataTexture(a,w,h,T.RGBAFormat);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
// Original material maps generated from a microscopic rounded-yarn height
// field, not a painted V-pattern. Height becomes tangent-space normal, albedo
// contains only yarn/fiber variation, roughness is derived independently.
export function cinematicTextile(kind='knit'){
 if(cache.has(kind))return cache.get(kind);const n=512,cellW=32,cellH=42,N=n*n;const H=new Float32Array(N),A=new Uint8Array(N*4),R=new Uint8Array(N*4),normal=new Uint8Array(N*4);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=n;const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle='#141414';c.fillRect(0,0,n,n);c.lineCap=c.lineJoin='round';
 const knit=kind==='knit'||kind==='rib',weave=kind==='linen'||kind==='woven';
 if(knit){
  // Each stitch is two rounded, interlocking yarn legs plus a low tucked
  // crossover. Multiple nested strokes create an actual convex yarn section.
  let sx=kind==='rib'?27:28,sy=kind==='rib'?36:46;
  function strand(x,y,side,w,shade,j){let off=(j-.5)*1.8; c.lineWidth=w;c.strokeStyle='rgb('+shade+','+shade+','+shade+')';c.beginPath();c.moveTo(x+sx*.5+off,y+sy*.89);c.bezierCurveTo(x+sx*(side<0?.11:.89),y+sy*.58,x+sx*(side<0?.05:.95),y+sy*.17,x+sx*.5+off,y-sy*.14);c.stroke();}
  for(let row=-1;row<Math.ceil(n/sy)+1;row++)for(let col=-1;col<Math.ceil(n/sx)+1;col++){let j=rng(row*213+col*19),x=col*sx+(row%2)*.8+(j-.5)*1.3,y=row*sy+(rng(row*13+col*31)-.5)*.8;for(const side of [-1,1])for(const [w,shade] of [[10,98],[8.5,125],[7,152],[5,179],[3,205],[1.3,224]])strand(x,y,side,w,shade,j);}
 }else if(weave){
  const sx=kind==='woven'?24:13,sy=kind==='woven'?17:13;
  for(let y=-sy;y<n+sy;y+=sy){for(let x=-sx;x<n+sx;x+=sx){let warp=(Math.round(x/sx+y/sy)%2===0),grad=warp?c.createLinearGradient(x,0,x+sx,0):c.createLinearGradient(0,y,0,y+sy);grad.addColorStop(0,'#484848');grad.addColorStop(.18,'#999');grad.addColorStop(.5,'#dedede');grad.addColorStop(.8,'#a5a5a5');grad.addColorStop(1,'#484848');c.fillStyle=grad;c.beginPath();c.roundRect(x+(warp?1:0),y+(warp?0:1),sx-(warp?2:0),sy-(warp?0:2),Math.min(sx,sy)*.26);c.fill();}}
 }else if(kind==='cord'){
  for(let x=0;x<n;x+=14){const q=c.createLinearGradient(x,0,x+14,0);q.addColorStop(0,'#373737');q.addColorStop(.18,'#919191');q.addColorStop(.46,'#d4d4d4');q.addColorStop(.76,'#bcbcbc');q.addColorStop(1,'#373737');c.fillStyle=q;c.fillRect(x,0,14,n);}
 }else{
  c.fillStyle='#888';c.fillRect(0,0,n,n);for(let i=0;i<26000;i++){const x=rng(i*11+3)*n,y=rng(i*7+77)*n,rx=.5+rng(i+817)*2,ry=.4+rng(i+82)*1.6,d=85+Math.floor(rng(i*13+89)*90);c.fillStyle='rgb('+d+','+d+','+d+')';c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
 }
 const data=c.getImageData(0,0,n,n).data;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,grain=(rng(i*7+319)-.5)*.10,fiber=(Math.sin(x*2.23+y*.88+Math.sin(y*.31)*1.5)+Math.sin(x*1.44-y*.37))*.019,base=data[i*4]/255;H[i]=clamp(base+fiber+grain*.36);const yarn=base,variation=.93+.12*(rng(i*5+41)-.5);const val=clamp((.65+.28*Math.sqrt(yarn))*variation+fiber*.80,0,1)*255;A.set([val,val,val,255],i*4);const rr=clamp((kind==='leather'?.62:.88)+(rng(i+211)-.5)*.13+.06*(1-yarn),0,1)*255;R.set([rr,rr,rr,255],i*4);}
 const wrap=(x,y)=>H[((y+n)%n)*n+(x+n)%n];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(wrap(x+1,y)-wrap(x-1,y))*2.1,dy=(wrap(x,y+1)-wrap(x,y-1))*2.1,l=Math.hypot(dx,dy,1);normal.set([127.5*(1-dx/l),127.5*(1+dy/l),127.5*(1+1/l),255],(y*n+x)*4);}
 const repeat=kind==='knit'?[3.45,2.7]:kind==='rib'?[2.4,1.8]:kind==='woven'?[3.0,2.7]:kind==='cord'?[1.75,1.4]:kind==='leather'?[1.5,1.5]:[2.6,2.2];
 const result={map:dataTexture(A,n,n,true,repeat),normalMap:dataTexture(normal,n,n,false,repeat),roughnessMap:dataTexture(R,n,n,false,repeat)};cache.set(kind,result);return result;
}
// Directional micro-strand maps for the solid sculpted hair, with shallow
// grooves and a roughness field instead of a smooth plastic finish.
export function hairFiberMaps(){if(cache.has('hair-fiber'))return cache.get('hair-fiber');const w=1024,h=512,H=new Float32Array(w*h),A=new Uint8Array(w*h*4),R=new Uint8Array(w*h*4),normal=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x,phase=y*2.4+.55*Math.sin(x*.025)+.9*Math.sin(x*.006+y*.04),fine=.5+.5*Math.sin(phase),cluster=.5+.5*Math.sin(y*.46+.5*Math.sin(x*.017));let noise=rng(i*11+81);H[i]=.46+.07*fine+.06*cluster+.012*noise;let v=clamp(.77+.16*fine+.04*cluster+.045*(noise-.5))*255;A.set([v,v,v,255],i*4);let rough=(.78+.08*(1-fine)+.035*(noise-.5))*255;R.set([rough,rough,rough,255],i*4);}
 const at=(x,y)=>H[((y+h)%h)*w+(x+w)%w];for(let y=0;y<h;y++)for(let x=0;x<w;x++){let dx=(at(x+1,y)-at(x-1,y))*5.0,dy=(at(x,y+1)-at(x,y-1))*5.0,l=Math.hypot(dx,dy,1);normal.set([127.5*(1-dx/l),127.5*(1+dy/l),127.5*(1+1/l),255],(y*w+x)*4);}
 const out={map:dataTexture(A,w,h,true,[1,1.8]),normalMap:dataTexture(normal,w,h,false,[1,1.8]),roughnessMap:dataTexture(R,w,h,false,[1,1.8])};cache.set('hair-fiber',out);return out;
}
export function armorSurfaceMaps(){if(cache.has('armor'))return cache.get('armor');const n=256,A=new Uint8Array(n*n*4),R=new Uint8Array(n*n*4),N=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,noise=rng(i*13+91),brush=.5+.5*Math.sin(y*1.8+.4*Math.sin(x*.09)),scratch=rng(Math.floor(y/2)*103+x%11)>.982?.04:0;const c=clamp(.83+.11*brush+.07*(noise-.5)-scratch)*255,rough=clamp(.83+.09*brush+.06*(noise-.5)+scratch)*255;A.set([c,c,c,255],i*4);R.set([rough,rough,rough,255],i*4);N.set([128+(noise-.5)*5,128+(brush-.5)*19,254,255],i*4);}const out={map:dataTexture(A,n,n,true,[1,1]),normalMap:dataTexture(N,n,n,false,[1,1]),roughnessMap:dataTexture(R,n,n,false,[1,1])};cache.set('armor',out);return out;}
