// Keep the supplied PCM samples byte-for-byte intact. WAV padding is only for the
// reference container tail (AAC gapless metadata can be longer than decoded PCM).
// Fail closed: an unavailable or malformed source is not a silent showcase.
export function oyasuWaveForTimeline(bytes, seconds) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 44 || !Number.isFinite(seconds) || seconds <= 0) throw new Error('Invalid original Oyasu soundtrack');
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const fourcc=(i)=>String.fromCharCode(...bytes.subarray(i,i+4));
  if(fourcc(0)!=='RIFF'||fourcc(8)!=='WAVE'||v.getUint32(4,true)+8!==bytes.length) throw new Error('Original Oyasu soundtrack is not a complete WAV');
  let rate=0,align=0,data=-1,len=0;
  for(let i=12;i+8<=bytes.length;){
    const id=fourcc(i),n=v.getUint32(i+4,true),end=i+8+n;
    if(end>bytes.length)throw new Error('Truncated original Oyasu soundtrack');
    if(id==='fmt '){
      if(n<16||v.getUint16(i+8,true)!==1||v.getUint16(i+22,true)!==16)throw new Error('Original Oyasu soundtrack is not 16-bit PCM');
      rate=v.getUint32(i+12,true);align=v.getUint16(i+20,true);
      if(!rate||!align||v.getUint16(i+10,true)*2!==align)throw new Error('Invalid original Oyasu PCM format');
    }else if(id==='data'){
      if(data!==-1)throw new Error('Original Oyasu soundtrack has multiple PCM chunks');
      data=i+8;len=n;
    }
    i=end+(n&1);
  }
  if(data<0||!rate||!align||!len||len%align)throw new Error('Original Oyasu PCM samples are missing');
  const target=Math.ceil(seconds*rate)*align,extra=Math.max(0,target-len);
  // A short AAC/container tail is expected; a much shorter/wrong source is not.
  if(extra>Math.ceil(rate*0.35)*align)throw new Error('Original Oyasu soundtrack length does not match this film');
  if(Math.abs(len/align/rate-seconds)>0.35)throw new Error('Original Oyasu soundtrack duration does not match this film');
  if(!extra)return bytes;
  const out=new Uint8Array(bytes.length+extra),dv=new DataView(out.buffer);
  out.set(bytes.subarray(0,data+len));out.set(bytes.subarray(data+len),data+len+extra);
  dv.setUint32(4,out.length-8,true);dv.setUint32(data-4,len+extra,true);
  return out;
}

export async function loadOyasuOriginalAudio(study,seconds,fetcher=fetch){
  if(!/^ref[1-5]$/.test(study))throw new Error('Unknown Oyasu soundtrack');
  const response=await fetcher('/api/studio/oyasu-club/audio/'+study,{cache:'no-store'});
  if(!response.ok)throw new Error('Original soundtrack unavailable for '+study+' (HTTP '+response.status+'). No substitute audio was used.');
  return oyasuWaveForTimeline(new Uint8Array(await response.arrayBuffer()),seconds);
}
