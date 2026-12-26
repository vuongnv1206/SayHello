export function shareFrame(portrait: boolean, reverse = false) {
  return portrait ? { left:52, top:52, width:976, height:500 }
    : { left:reverse ? 686 : 26, top:26, width:488, height:578 };
}

export function shareCrop(portrait:boolean, width:number, height:number, focus = 50) {
  const frame = shareFrame(portrait);
  const scale = Math.max(frame.width/width, frame.height/height);
  const w = Math.min(width, Math.round(frame.width/scale));
  const h = Math.min(height, Math.round(frame.height/scale));
  return {left: Math.round((width-w)/2), top: Math.round((height-h)*Math.min(100,Math.max(0,focus))/100),
    width:w, height:h};
}
