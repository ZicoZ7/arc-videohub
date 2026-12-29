import * as T from 'three';
import {tactile as procedural} from './materials.mjs';
import {pbrData} from './pbr-data.mjs';
// The source images are local, verified CC0 assets. One bounded-resolution
// image per map; repeat clones share pixels on the GPU.
const maps=new Map(),variants=new Map(),materials=new Map();let loading;
const aliases={grass:'grass',rock:'rock',stone:'stone',brick:'brick',wood:'wood',plaster:'plaster',concrete:'concrete',cobbles:'cobbles',cloth:'cloth',canvas:'cloth',knit:'cloth',satin:'cloth',leather:'leather'};
function decode(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Local PBR map did not decode'));image.src=src;});}
function imageTexture(image,color){const tex=new T.Texture(image);tex.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;tex.userData.sharedPBR=true;return tex;}
function tintable(img,name){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
// Keep the direct photo albedo detail, but normalize average brightness to
// preserve the original color-directed scenery. Natural terrain retains hues.
let mean=0;for(let i=0;i<d.length;i+=4)mean+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];mean/=d.length/4;
const natural=['grass','rock','cobbles','stone'].includes(name);for(let i=0;i<d.length;i+=4){const v=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2],lum=Math.max(32,Math.min(251,192+(v-mean)*1.25));for(let j=0;j<3;j++)d[i+j]=natural?Math.max(0,Math.min(255,lum+(d[i+j]-v)*.50)):lum;}
ctx.putImageData(im,0,0);return c;}
export function preparePBR(){if(!loading)loading=Promise.all(Object.entries(pbrData).map(async([name,data])=>{const [original,normal,rough]=await Promise.all([decode(data.albedo),decode(data.normal),decode(data.rough)]);maps.set(name,{map:imageTexture(tintable(original,name),true),normalMap:imageTexture(normal,false),roughnessMap:imageTexture(rough,false),original:imageTexture(original,true)});}));return loading;}
function getMaps(name,repeat,natural){let key=[name,repeat,natural].join('-');if(variants.has(key))return variants.get(key);const original=maps.get(name);if(!original)return null;const out={};for(const k of ['map','normalMap','roughnessMap']){const tex=(k==='map'&&natural?original.original:original[k]);if(repeat===1)out[k]=tex;else{out[k]=tex.clone();out[k].repeat.set(repeat,repeat);out[k].userData.sharedPBR=true;out[k].needsUpdate=true;}}variants.set(key,out);return out;}
export function surface(color,kind='canvas',options={}){const name=aliases[kind],repeat=options.repeat??1,physical=getMaps(name,repeat,options.natural??false);if(!physical)return procedural(color,kind,options);const key=[color,kind,repeat,options.roughness,options.metalness,!!options.natural].join('|');if(materials.has(key))return materials.get(key);
const m=new T.MeshPhysicalMaterial({color,...physical,normalScale:new T.Vector2(.76,.76),roughness:options.roughness??.9,metalness:options.metalness??0,clearcoat:kind==='leather'?.12:0,clearcoatRoughness:.56});m.userData.sharedPBR=true;materials.set(key,m);return m;}
export function pbrStats(){return {available:maps.size,materials:materials.size};}
