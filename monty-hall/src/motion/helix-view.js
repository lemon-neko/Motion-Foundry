// Orthographic view. Angles in radians, rise in px/turn. Top view hides signed height.
export const helix=(pitch,phase,rise,count)=>{
 const d=Math.cos(pitch),v=Math.sin(pitch)
 return (i,r,h=0)=>{
  const a=phase+i*2*Math.PI/count
  return [r*Math.cos(a),v*r*Math.sin(a)-d*(h+i*rise/count)]
 }
}
