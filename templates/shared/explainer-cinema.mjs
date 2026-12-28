// Explainer Pro low-key physical studio lighting + optical depth of field.
// One HDR target, one depth texture, one modest gather pass. No full-frame blur,
// no external texture/service, no stateful effects. Native presenter stays separate.
export function createExplainerCinema(T,renderer,width,height){
 const ew=256,eh=128,data=new Float32Array(ew*eh*4);
 for(let y=0;y<eh;y++)for(let x=0;x<ew;x++){
  const u=x/ew,v=y/eh,i=4*(y*ew+x);
  const panel=(cx,cy,sx,sy)=>Math.exp(-Math.pow(Math.min(Math.abs(u-cx),1-Math.abs(u-cx))/sx,6)-Math.pow((v-cy)/sy,6));
  const a=panel(.18,.31,.085,.095)*5.6,b=panel(.67,.39,.038,.16)*2.1,base=.018+.015*Math.sin(Math.PI*v);
  data[i]=base+a+b*.55;data[i+1]=base+a*.78+b*.72;data[i+2]=base+a*.57+b;data[i+3]=1;
 }
 const e=new T.DataTexture(data,ew,eh,T.RGBAFormat,T.FloatType);e.mapping=T.EquirectangularReflectionMapping;e.colorSpace=T.LinearSRGBColorSpace;e.needsUpdate=true;
 const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromEquirectangular(e);e.dispose();pmrem.dispose();
 const target=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,depthBuffer:true,stencilBuffer:false,samples:2});
 target.depthTexture=new T.DepthTexture(width,height,T.UnsignedIntType);target.depthTexture.minFilter=T.NearestFilter;target.depthTexture.magFilter=T.NearestFilter;
 const u={image:{value:target.texture},depthMap:{value:target.depthTexture},resolution:{value:new T.Vector2(width,height)},nearZ:{value:.01},farZ:{value:40},focus:{value:1},aperture:{value:8},vignette:{value:.24},exposure:{value:1}};
 const material=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:true,
 vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform sampler2D image,depthMap; uniform vec2 resolution;uniform float nearZ,farZ,focus,aperture,vignette,exposure;varying vec2 uv0;
 float z(vec2 p){float d=texture2D(depthMap,p).x; return nearZ*farZ/max(.00001,farZ-d*(farZ-nearZ));}
 void main(){
  float center=z(uv0);float coc=clamp(abs(center-focus)/max(center,.1)*aperture,0.,9.);
  vec3 rgb=texture2D(image,uv0).rgb;float weight=1.;
  // Reject samples from nearer opaque silhouettes to preserve a clean in-focus edge.
  for(int i=0;i<12;i++){float a=float(i)*2.399963;float r=sqrt((float(i)+.5)/12.);vec2 p=clamp(uv0+vec2(cos(a),sin(a))*r*coc/resolution,vec2(0.),vec2(1.));float dz=z(p);float w=1.-smoothstep(.10,.38,(center-dz)/max(.1,focus));rgb+=texture2D(image,p).rgb*w;weight+=w;}
  rgb/=weight;vec2 p=(uv0-vec2(.5,.51))*vec2(1.,1.1);float edge=smoothstep(.18,.72,length(p));
  rgb*=exposure*(1.-vignette*edge);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const post=new T.Scene();post.add(new T.Mesh(new T.PlaneGeometry(2,2),material));const ortho=new T.Camera();
 function world(bg=0x101010){
  const s=new T.Scene();s.background=new T.Color(bg);s.environment=env.texture;s.environmentIntensity=.29;
  s.add(new T.HemisphereLight(0xb4c9dd,0x302218,.16));
  const key=new T.SpotLight(0xffd5b2,14,5,.67,.72,2);key.position.set(-1.2,1.75,1.45);key.target.position.set(0,.20,.06);
  key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.camera.near=.1;key.shadow.camera.far=5;key.shadow.bias=-.00015;key.shadow.normalBias=.004;key.shadow.radius=4.5;s.add(key,key.target);
  const rim=new T.DirectionalLight(0xa8c7ea,.42);rim.position.set(1.5,1.1,-1.9);s.add(rim);
  s.userData.cinemaKey=key;return s;
 }
 function draw(scene,camera,mode=''){
  u.nearZ.value=camera.near;u.farZ.value=camera.far;u.focus.value=camera.userData.focusDistance||1;
  u.aperture.value=mode==='measure'?1.2:mode==='anatomy-reveal'||mode==='vascular-detail'?2.3:mode==='skin-macro'?8:mode==='fungal-detail'||mode==='lumen'?11:5.2;
  u.vignette.value=mode==='lumen'?.15:.32;u.exposure.value=1.02;
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,ortho);
 }
 return {world,draw};
}
