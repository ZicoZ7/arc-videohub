import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const rng=seed=>{let x=seed>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296;}};
const geometries=new Map();
export function rounded(w,h,d,r=.035){const key=[w,h,d,r].join('/');if(!geometries.has(key))geometries.set(key,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.45,h*.45,d*.45)));return geometries.get(key)}
export function mesh(geometry,material,parent,x=0,y=0,z=0,shadow=true){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent?.add(m);return m}
export function box(parent,mat,w,h,d,x=0,y=0,z=0,r=.025,shadow=true){return mesh(r?rounded(w,h,d,r):new T.BoxGeometry(w,h,d),mat,parent,x,y,z,shadow)}
export const material=(c,opts={})=>new T.MeshStandardMaterial({color:c,roughness:.86,metalness:0,...opts});
export function canvasTexture(draw,size=256){const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');draw(ctx,size);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const pal=(ctx,base)=>{ctx.fillStyle=base;ctx.fillRect(0,0,256,256)};
function grain(ctx,seed=1,alpha=.18){const random=rng(seed); for(let i=0;i<21000;i++){const v=random();ctx.fillStyle=v>.52?`rgba(255,255,255,${alpha*random()})`:`rgba(0,0,0,${alpha*random()})`;ctx.fillRect(random()*256,random()*256,1+random()*1.5,1+random()*1.5)}}
export function cloth(color,pattern='plain',seed=1){const random=rng(seed);const texture=canvasTexture((ctx)=>{pal(ctx,color);grain(ctx,seed,.055);ctx.strokeStyle='rgba(255,255,255,.035)';ctx.lineWidth=.6;for(let y=0;y<256;y+=3){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke()}if(pattern==='knit'){for(let x=1;x<256;x+=9){ctx.strokeStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,256);ctx.stroke()}}if(pattern==='weave'){for(let x=0;x<256;x+=13){ctx.fillStyle='rgba(5,15,27,.055)';ctx.fillRect(x,0,2,256)}}if(pattern==='fleck'){for(let i=0;i<130;i++){ctx.fillStyle=random()>.5?'rgba(255,255,255,.11)':'rgba(0,0,0,.14)';ctx.fillRect(random()*256,random()*256,5+random()*16,2+random()*6)}}});return material(0xffffff,{map:texture,roughness:.94});}
export function worldTextures(){return {
 brick:canvasTexture(ctx=>{pal(ctx,'#b5a292');const r=rng(94);for(let y=0;y<256;y+=32){for(let x=-64;x<256;x+=64){const xx=x+(y/32%2)*32;let v=r();ctx.fillStyle=`rgb(${Math.round(136+v*42)},${Math.round(54+v*18)},${Math.round(40+v*17)})`;ctx.fillRect(xx+2,y+2,60,28);ctx.strokeStyle='rgba(255,230,195,.15)';ctx.strokeRect(xx+3,y+3,58,26)}}grain(ctx,21,.10)}),
 wood:canvasTexture(ctx=>{pal(ctx,'#a77542');const r=rng(99);for(let i=0;i<170;i++){ctx.strokeStyle=`rgba(${r()>.5?'61,31,18':'249,213,139'},${.08+r()*.13})`;ctx.lineWidth=.5+r()*2;let y=r()*256;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(84,y-8*r(),167,y+12*r(),256,y);ctx.stroke()}grain(ctx,15,.11)}),
 stone:canvasTexture(ctx=>{pal(ctx,'#656e76');const r=rng(12);for(let i=0;i<650;i++){ctx.fillStyle=r()>.5?'rgba(210,220,220,.10)':'rgba(9,17,24,.11)';ctx.fillRect(r()*256,r()*256,4+r()*26,3+r()*17)}grain(ctx,13,.27)}),
 grass:canvasTexture(ctx=>{pal(ctx,'#659e50');const r=rng(66);for(let i=0;i<800;i++){ctx.strokeStyle=r()>.5?'rgba(192,214,95,.25)':'rgba(21,67,39,.30)';ctx.beginPath();let x=r()*256,y=r()*256;ctx.moveTo(x,y);ctx.lineTo(x+1+r()*6,y-2-r()*8);ctx.stroke()}grain(ctx,88,.2)}),
 cobble:canvasTexture(ctx=>{pal(ctx,'#3d424a');const r=rng(26);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){let v=65+r()*38;ctx.fillStyle=`rgb(${v},${v*.98},${v*.91})`;ctx.beginPath();ctx.roundRect(x+1,y+1,29,29,5);ctx.fill();ctx.strokeStyle='#52545a';ctx.stroke()}grain(ctx,43,.16)}),
 foliage:canvasTexture(ctx=>{pal(ctx,'#388245');const r=rng(100);for(let i=0;i<1250;i++){ctx.fillStyle=r()>.5?'rgba(183,217,96,.22)':'rgba(12,60,26,.32)';let x=r()*256,y=r()*256;ctx.beginPath();ctx.ellipse(x,y,2+r()*6,1+r()*3,r()*6,0,2*Math.PI);ctx.fill()}})
}}
export function tiled(t,rx,ry,opts={}){t=t.clone();t.repeat.set(rx,ry);t.needsUpdate=true;return material(0xffffff,{map:t,roughness:.94,...opts})}
export function tube(parent,mat,a,b,r=.035,segments=8){let p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);const obj=mesh(new T.CylinderGeometry(r,r,v.length(),segments),mat,parent);obj.position.copy(p).add(q).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return obj;}
export function setSegment(obj,a,b,axis=new T.Vector3(0,-1,0)){const v=b.clone().sub(a);obj.position.copy(a).add(b).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(axis,v.normalize());}
export function disposeScene(root){const mats=new Set(),maps=new Set();root.traverse(o=>{if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m)}if(o.geometry && ![...geometries.values()].includes(o.geometry))o.geometry.dispose()});for(const m of mats){for(const key of ['map','normalMap','roughnessMap','emissiveMap','alphaMap'])if(m[key])maps.add(m[key]);m.dispose()}for(const map of maps)map.dispose()}
