import {arc3dData} from './data.mjs';
const UNIT=1.8/(702-59.5), F=702;
export const arc3dCast=Object.freeze({
  suit:{name:'Arc - Suit',description:'Black business suit, original red branded tie, original jacket back logo'},
  tracksuit:{name:'Arc - Tracksuit',description:'Navy camouflage, original white side panels and woven ARC LOCKIN print'}
});
export const arc3dClips=Object.freeze([
  {id:'@arc-present',name:'Present',seconds:2.8},
  {id:'@arc-wave',name:'Wave',seconds:2.8},
  {id:'@arc-walk',name:'Walk in place',seconds:2.4}
]);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const lerp=(a,b,t)=>a+(b-a)*t;
function profilePoint(p,y,th){
  const arr=p.profile;
  let i=0;while(i<arr.length-2&&arr[i+1][0]<y)i++;
  const a=arr[i],b=arr[i+1],f=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
  const cx=lerp(a[1],b[1],f),rx=lerp(a[2],b[2],f),cz=lerp(a[3],b[3],f),rz=lerp(a[4],b[4],f);
  const si=Math.sin(th),co=Math.cos(th),expo=p.round;
  return [cx+rx*Math.sign(si)*Math.pow(Math.abs(si),expo),y,cz+rz*Math.sign(co)*Math.pow(Math.abs(co),expo)];
}
const to3=([x,y,z])=>[x*UNIT,(F-y)*UNIT,z*UNIT];
function buildSkeleton(T,root){
  const bones=[],byName={};
  function bone(name,p,parent=null){const o=new T.Bone();o.name=name;const xyz=to3(p);o.position.fromArray(xyz);
    if(parent){o.position.sub(parent.absolute);parent.node.add(o);}else root.add(o);
    const entry={name,node:o,absolute:new T.Vector3(...xyz),index:bones.length};bones.push(o);byName[name]=entry;return entry;
  }
  const hips=bone('Arc_Hips',[0,355,0]);
  const spine=bone('Arc_Spine',[0,315,-3],hips);
  const chest=bone('Arc_Chest',[0,207,-10],spine);
  const neck=bone('Arc_Neck',[0,158,0],chest),head=bone('Arc_Head',[0,133,3],neck);
  for(const side of [-1,1]){
    const s=side<0?'L':'R';
    const shoulder=bone('Arc_Shoulder'+s,[side*78,191,-19],chest);
    const fore=bone('Arc_Forearm'+s,[side*107,300,-14],shoulder);
    bone('Arc_Hand'+s,[side*109,398,2],fore);
    const thigh=bone('Arc_Thigh'+s,[side*42,422,-8],hips);
    const shin=bone('Arc_Shin'+s,[side*54,548,-17],thigh);
    bone('Arc_Foot'+s,[side*69,665,-15],shin);
  }
  root.updateMatrixWorld(true);
  return {bones,byName,skeleton:new T.Skeleton(bones)};
}
function getWeights(part,y,rig){
  const key=n=>rig.byName['Arc_'+n].index;
  const s=part.side<0?'L':'R';
  function between(a,b,start,end){const t=smooth((y-start)/(end-start));return [[key(a),key(b),0,0],[1-t,t,0,0]];}
  function only(a){return [[key(a),0,0,0],[1,0,0,0]];}
  if(part.kind==='head')return only(part.name==='head'?'Head':'Neck');
  if(part.kind==='hips')return only('Hips');
  if(part.kind==='body'){
    if(y<278)return between('Chest','Spine',246,280);
    return between('Spine','Hips',310,355);
  }
  if(part.kind==='arm'){
    if(y<270)return only('Shoulder'+s);
    if(y<373)return between('Shoulder'+s,'Forearm'+s,273,328);
    return between('Forearm'+s,'Hand'+s,378,403);
  }
  if(part.kind==='hand')return only('Hand'+s);
  if(part.kind==='leg'){
    if(y<490)return only('Thigh'+s);
    if(y<633)return between('Thigh'+s,'Shin'+s,512,582);
    return between('Shin'+s,'Foot'+s,635,673);
  }
  return only('Foot'+s);
}
function buildGeometry(T,data,rig){
  const pos=[],uv=[],indices=[],si=[],sw=[],parts=[];
  for(const part of data.parts){
    const n=pos.length/3,profile=part.profile,y0=profile[0][0],y1=profile.at(-1)[0],rows=Math.max(14,Math.ceil((y1-y0)/2.8)),cols=84;
    const [tx,ty,tw,th]=part.tile;
    for(let r=0;r<=rows;r++){
      const f=r/rows,y=lerp(y0,y1,f),w=getWeights(part,y,rig);
      for(let j=0;j<=cols;j++){
        const u=j/cols;pos.push(...to3(profilePoint(part,y,u*2*Math.PI)));
        uv.push((tx+.5+u*(tw-1))/data.atlasWidth,1-(ty+.5+f*(th-1))/data.atlasHeight);
        si.push(...w[0]);sw.push(...w[1]);
      }
    }
    const stride=cols+1;for(let r=0;r<rows;r++)for(let j=0;j<cols;j++){
      const a=n+r*stride+j,b=a+1,c=a+stride,d=c+1;indices.push(a,c,b,b,c,d);
    }
    // Close each tiny seam at the tips. UVs sample the art's own top/bottom boundary.
    for(const end of [0,rows]){
      const r=end===0?0:rows;const first=n+r*stride;
      const y=end===0?y0:y1,w=getWeights(part,y,rig);
      const [cx,cy,cz]=to3(profilePoint(part,y,0));
      const k=pos.length/3;pos.push(cx,cy,cz);uv.push((tx+tw*.5)/data.atlasWidth,1-(ty+(end===0?0:th))/data.atlasHeight);si.push(...w[0]);sw.push(...w[1]);
      for(let j=0;j<cols;j++){if(end===0)indices.push(k,first+j+1,first+j);else indices.push(k,first+j,first+j+1);}
    }
    parts.push({name:part.name,offset:n,vertices:pos.length/3-n});
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
  g.setIndex(indices);g.computeVertexNormals();
  // Shared UV seam normals prevent a visible lighting discontinuity at the front.
  for(const part of parts){
    const rows=Math.floor((part.vertices-2)/85);for(let r=0;r<rows;r++){
      const l=part.offset+r*85,ri=l+84,n=g.attributes.normal;
      const a=new T.Vector3().fromBufferAttribute(n,l).add(new T.Vector3().fromBufferAttribute(n,ri)).normalize();
      n.setXYZ(l,a.x,a.y,a.z);n.setXYZ(ri,a.x,a.y,a.z);
    }
  }
  g.computeBoundingBox();g.computeBoundingSphere();
  return {geometry:g,parts};
}
export async function createArcAssetActor(T,id='suit'){
  const d=arc3dData[id];if(!d)throw Error('Unknown Arc 3D outfit: '+id);
  const root=new T.Group();root.name='Arc_3D_'+id;
  const rig=buildSkeleton(T,root),{geometry:g,parts}=buildGeometry(T,d,rig);
  const tex=await new T.TextureLoader().loadAsync(d.atlas);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=T.ClampToEdgeWrapping;tex.wrapT=T.ClampToEdgeWrapping;tex.anisotropy=4;tex.name='Arc_'+id+'_owner_art';
  const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.FrontSide});
  const mesh=new T.SkinnedMesh(g,mat);mesh.name='Arc_'+id+'_volumetric';root.add(mesh);mesh.bind(rig.skeleton);mesh.frustumCulled=false;
  // Tiny silhouette ink outline, extruded along normals in rest space and skinned to the same rig.
  const outlineG=g.clone(),nv=outlineG.attributes.normal,pv=outlineG.attributes.position;
  for(let i=0;i<pv.count;i++)pv.setXYZ(i,pv.getX(i)+nv.getX(i)*.0015,pv.getY(i)+nv.getY(i)*.0015,pv.getZ(i)+nv.getZ(i)*.0015);
  pv.needsUpdate=true;
  const outline=new T.SkinnedMesh(outlineG,new T.MeshBasicMaterial({color:'#151518',side:T.BackSide,toneMapped:false}));outline.name='Arc_ink_outline';
  root.add(outline);outline.bind(rig.skeleton);outline.frustumCulled=false;
  const named=n=>rig.byName['Arc_'+n].node;
  const pose=(options={})=>{
    for(const bone of rig.bones)bone.rotation.set(0,0,0);
    const time=Number(options.seconds??options.time??0),motion=String(options.gesture??options.clip??'');
    const phase=(time%2.8)/2.8,hold=smooth(Math.min(phase*4,(1-phase)*4));
    let gesture=motion.replace('@arc-','');
    if(options.reach>0&&!gesture)gesture='present';
    const amount=Number.isFinite(options.reach)?Math.max(0,Math.min(1,options.reach)):hold;
    if(gesture==='present'){
      named('ShoulderR').rotation.z=.64*amount;named('ForearmR').rotation.z=.48*amount;
      named('ForearmR').rotation.x=-.27*amount;named('HandR').rotation.z=.12*amount;
      named('Head').rotation.y=.09*amount;named('Chest').rotation.y=.06*amount;
    }else if(gesture==='wave'){
      named('ShoulderR').rotation.z=.62*hold;named('ForearmR').rotation.z=1.86*hold;
      named('ForearmR').rotation.x=-.18*hold;named('HandR').rotation.z=.22*hold*Math.sin(time*12);
      named('Head').rotation.z=.035*hold;
    }else if(gesture==='walk'){
      const v=Math.sin(time*Math.PI*2/1.2);
      named('ThighL').rotation.x=.17*v;named('ThighR').rotation.x=-.17*v;
      named('ShinL').rotation.x=.16*Math.max(0,-v);named('ShinR').rotation.x=.16*Math.max(0,v);
      named('ShoulderL').rotation.x=-.14*v;named('ShoulderR').rotation.x=.14*v;
      named('ForearmL').rotation.x=-.09*(1+v);named('ForearmR').rotation.x=-.09*(1-v);
    }
    if(Number.isFinite(options.nod))named('Head').rotation.x=options.nod;
    if(Number.isFinite(options.look))named('Head').rotation.y=options.look;
    if(options.joints)for(const [label,angles] of Object.entries(options.joints)){const entry=rig.byName[label]??rig.byName['Arc_'+label];if(entry&&Array.isArray(angles))entry.node.rotation.set(...angles);}
    root.updateMatrixWorld(true);
  };
  pose();
  return {root,mesh,rig:rig.skeleton,pose,clips:arc3dClips,expressions:[],metadata:{id,name:arc3dCast[id].name,sourceSha256:d.sourceSha256,heightM:1.80,parts:parts.map(p=>p.name),vertices:g.attributes.position.count,bones:rig.bones.length,texture:'Baked source-art 2048x2048, exact supplied reference projection; built-in illustrated shadow/ink'}};
}

