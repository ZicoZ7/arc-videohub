import {resolveDiagramCharacter,diagramCast,drawDiagramHead} from './characters.mjs';
import {drawDiagramHeadAtAngle} from './turntable.mjs';

export function diagramLoft(T,rows,steps=48){
  const vertices=[],faces=[];
  for(const [y,x,front,back] of rows){
    for(let j=0;j<=steps;j++){
      const angle=j*Math.PI*2/steps;
      vertices.push(x*Math.cos(angle),y,(front+back)/2+(front-back)*.5*Math.sin(angle));
    }
  }
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<steps;j++){
    const a=i*(steps+1)+j,b=a+steps+1;
    faces.push(a,b,a+1,b,b+1,a+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(faces);
  g.computeVertexNormals();return g;
}
function paintMap(T,paint){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
  const map=new T.CanvasTexture(c);map.minFilter=T.LinearFilter;
  return {map,draw(opts){ctx.clearRect(0,0,512,512);ctx.save();ctx.translate(256,256);ctx.scale(2,2);paint(ctx,opts);ctx.restore();map.needsUpdate=true;}};
}
const rgb=(T,hex)=>new T.Vector3(parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5,7),16)/255);
export function createTurntableHead(T,id){
  const a=resolveDiagramCharacter(id);
  const front=paintMap(T,(ctx,o)=>drawDiagramHead(ctx,id,o)),side=paintMap(T,(ctx,o)=>drawDiagramHeadAtAngle(ctx,id,Math.PI/2,o.expression,o.blink));
  const back=paintMap(T,(ctx,o)=>drawDiagramHeadAtAngle(ctx,id,Math.PI,o.expression,o.blink));
  // Rounded sculpt rather than a long extrusion. Projection maps reuse the orthographic drawings.
  const rows=[
    [-.662,.01,.105,.095],[-.622,.215,.244,-.16],[-.527,.385,.327,-.256],[-.40,.501,.410,-.346],
    [-.25,.59,.444,-.44],[-.11,.648,.474,-.50],[-.02,.656,.529,-.516],[.102,.657,.481,-.542],
    [.220,.664,.484,-.58],[.345,.637,.449,-.569],[.44,.597,.424,-.549],[.55,.529,.381,-.502],
    [.635,.444,.327,-.433],[.706,.351,.25,-.35],[.762,.24,.147,-.278],[.795,.12,.07,-.206],[.805,.006,-.06,-.07]
  ];
  const g=diagramLoft(T,rows);
  const m=new T.ShaderMaterial({
    uniforms:{viewAngle:{value:0},front:{value:front.map},side:{value:side.map},rear:{value:back.map},skin:{value:rgb(T,a.skin)},hair:{value:rgb(T,a.hair)}},
    vertexShader:'varying vec3 at; varying vec3 norm; void main(){at=position;norm=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:[
      'varying vec3 at; varying vec3 norm; uniform float viewAngle; uniform sampler2D front; uniform sampler2D side; uniform sampler2D rear; uniform vec3 skin; uniform vec3 hair;',
      'void main(){',
      'vec3 n=normalize(norm); vec2 uv=vec2(.5+at.x/2.16,.5+at.y/2.16);',
      'vec4 f=texture2D(front,uv); vec4 s=texture2D(side,vec2(.5+(at.z+.02)/1.82,.5+at.y/2.16));',
      'vec4 b=texture2D(rear,vec2(1.0-uv.x,uv.y));',
      'vec3 base=mix(skin,hair,smoothstep(.24,.44,at.y));',
      'float c=cos(viewAngle); float fw=smoothstep(.15,.91,c); float bw=smoothstep(.09,.93,-c);',
      'vec3 col=mix(base,s.rgb,s.a); col=mix(col,f.rgb,fw*f.a); col=mix(col,b.rgb,bw*b.a);',
      'float shade=.93+.06*max(0.0,n.y)+.06*max(0.0,n.z);',
      'gl_FragColor=vec4(col*shade,1.0);}',
    ].join('\n')
  });
  m.side=T.DoubleSide;
  const o=new T.Mesh(g,m);
  let faceKey='';
  return {object:o,update(opts){m.uniforms.viewAngle.value=opts.view ?? 0;
    const k=[opts.expression,Math.round(opts.blink*9)].join(':');if(k===faceKey)return;faceKey=k;
    front.draw(opts);side.draw(opts);back.draw(opts);}};
}
