// Vertical Fit: keep the original authored camera and fit the whole wide picture.
export const verticalFit = Object.freeze({name:'Vertical Fit',key:'vertical-fit',width:1080,height:1920});
export function fitRectangle(w,h,sourceWidth,sourceHeight){
 const k=Math.min(w/sourceWidth,h/sourceHeight);
 const width=sourceWidth*k, height=sourceHeight*k;
 return {x:(w-width)/2,y:(h-height)/2,width,height};
}
export function createVerticalFitScene(canvas,settings,sourceFactory){
 const sourceWidth=settings.contentWidth??1920,sourceHeight=settings.contentHeight??1080;
 if(sourceWidth*9!==sourceHeight*16)throw new Error('Vertical Fit requires a 16:9 landscape source.');
 const source=document.createElement('canvas');
 source.width=sourceWidth;source.height=sourceHeight;
 const renderer=sourceFactory(source,{...settings,width:sourceWidth,height:sourceHeight,profile:'youtube',size:{width:sourceWidth,height:sourceHeight}});
 const {width:w,height:h}=settings;canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d',{alpha:false});
 const fit=fitRectangle(w,h,sourceWidth,sourceHeight);
 function paint(){
  g.setTransform(1,0,0,1,0,0);
  g.fillStyle='#000';g.fillRect(0,0,w,h);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(source,fit.x,fit.y,fit.width,fit.height);
 }
 return {
  ready:renderer.ready,
  drawFrame(frame){renderer.drawFrame(frame);paint();},
  ...(renderer.setLook&&{async setLook(...a){await renderer.setLook(...a);paint();}}),
  ...(renderer.setEnvironment&&{async setEnvironment(...a){await renderer.setEnvironment(...a);paint();}}),
  dispose(){renderer.dispose?.();}
 };
}

