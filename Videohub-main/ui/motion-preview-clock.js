// Silent, render-driven Pro motion-study clock. On constrained hardware,
// never skip the action/cut for a slow frame; voiced films retain audio master.
export function advanceSilentPreview(frame,elapsedMs,fps,lastFrame){
 return Math.min(lastFrame,frame+Math.min(2,Math.max(0,elapsedMs)*fps/1000));
}
