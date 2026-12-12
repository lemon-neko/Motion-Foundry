export const cues=[
[0,'这一行，只有八个字。'],[2.65,'我走了整整三公里。'],[5.7,'第一遍，没读懂。'],[8,'第二遍，我有点急了。'],[10.8,'第三遍，书上明明写着'],[13.1,'“由此可得。”'],[15,'我读出来的却是'],[16.6,'“怎么就你不会？”'],[19.2,'我摸到了手机。'],[21.6,'屏幕还没亮。'],[23.55,'我先松了口气。'],[25.8,'有时，拖延躲开的，'],[28,'是那句“怎么就你”。']]
export function frame(t){
const black='#151619',paper='#f4ebd8',red='#e33721',ice='#a4d8d7',sin=Math.sin,cos=Math.cos,pi=Math.PI
const g=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const box=(x,y,w,h,a,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${a}"/>`
const c=(x,y,r,a)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/>`
const l=(d,a,w=0)=>`<path d="${d}" fill="${w?'none':a}" stroke="${w?a:'none'}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const z=(x,y,v,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${v}</g>`
const txt=(x,y,n,v,a)=>`<text x="${x}" y="${y}" font-size="${n}" fill="${a}" font-family="PingFang SC,sans-serif" font-weight="600">${v}</text>`
const fade=(o,v)=>o<=0?'':`<g opacity="${Math.min(o,1)}">${v}</g>`
const run=1-g(11,13),stride=sin(t*13)*run,slump=g(14,18)-g(21,23)
function cat(x,y,s,coat=black){
const tail=many(24,k=>`${-15-k*3.7},${-51+sin(k*.28-t*6)*(k*.35)+k*slump} `)
return z(x,y-3*Math.abs(stride),l('M-10 -19Q-47 -5 -43 -35',coat,6)+[-1,1].map(d=>l(`M${d*7} -24L${d*10+d*stride*15} -2h7`,coat,7)).join('')+
l('M-14 -58Q-22 -40 -20 -19Q0 -10 21 -19L13 -57Z',coat)+
z(0,-52,l('M-24 -22L-22 -51L-7 -40Q1 -43 9 -40L24 -51L26 -16Q21 0 0 0Q-27 0 -24 -22Z',coat)+c(1,-21,3,coat===black?paper:black)+c(17,-21,3,coat===black?paper:black),1,9+slump*24-14*g(21.5,24.6))+
l('M-14 -51L16 -51',red,8)+l('M-14 -51L'+tail,red,6),s)}
let v='',fg=black
if(t<5.7){
const p=g(1.9,4.7),x=112+466*g(.2,5.5)
v=box(0,0,720,1280,paper)+c(536,285,100+90*p,red)
const row='由此可得以下结论'
v+=z(360-(x-360)*1.68*p,640,many(17,j=>{let y=(j-8)*92;return j===8?txt(-280,y,70,row,black):many(10,k=>box(-280+k*57,y-43,36+10*sin(k*j),8+5*(k%2),'#d9d1be',2))})+l('M-284 15H284',red,4)+cat(x-360,-65,1.15),1.02+.91*p,-13*p)
v+=box(0,1010,720,270,paper)
}else if(t<13.1){
const q=g(6,11.7),u=(t-5.7)/2.46*2*pi,tilt=.13+.67*q,R=293
const at=a=>[R*cos(a),tilt*R*sin(a)]
v=box(0,0,720,1280,black);fg=paper
let ring=many(96,k=>{
let a=k*pi/48,b=a+.064,[x,y]=at(a),[X,Y]=at(b),h=122*(1-q*.5)*(1+.024*sin(9*a+t*4))
return l(`M${x} ${y}L${X} ${Y}v${h}L${x} ${y+h}Z`,sin(a)>0?paper:'#948d80')+l(`M${x} ${y+h}L${X} ${Y+h}`,red,3)
})
let pos=at(u+pi)
v+=txt(44,267,159,'0'+Math.min(3,1+Math.floor((t-5.7)/2.46)),red)
v+=z(360,590,ring+many(3,k=>{let a=pi+k*pi*2/3;return c(...at(a),6,red)})+cat(...pos,.8+.22*sin(u+pi),paper),.96,18-52*q)
v+=many(28,k=>fade(.24,l(`M${70+k*22} 935v${k%3?7:19}`,paper,2)))+c(70+594*((u/(2*pi))%1),944,8,red)
}else if(t<19.2){
const q=g(14.65,16.65),hit=g(16.45,16.85)
v=box(0,0,720,1280,paper)
v+=fade(1-q,z(360,470,txt(-262,0,131,'由此可得',black)+l('M-255 38H255',red,9),1+.27*q,-4*q))
v+=fade(q,z(360,520,box(-366,-420,732,790,red)+txt(-282,-179,177,'怎么就',paper)+txt(-291,86,270,'你',black)+txt(-9,67,144,'不会',paper)+txt(140,274,200,'？',paper),.76+.24*hit,-7+4*hit))
v+=cat(336,944,1.56-.46*q)
}else{
const breath=g(21.5,24.6),rise=g(24,29.8)
v=box(0,0,720,1280,'#122730');fg=paper
v+=c(358,488,248+breath*61,'#28545e')+c(358,488,205+breath*50,'#54868b')+c(358,488,157+breath*54,ice)
v+=z(360,549,box(-140,-277,280,554,paper,45)+box(-135,-272,270,544,black,42)+box(-36,-256,72,7,'#41474a',4),1.24-.62*breath,11*(1-breath))
v+=many(23,k=>{let y=725+12*k;return l('M-15 '+y+many(32,j=>'L'+(j*25)+' '+(y+(6+breath*10)*sin(.34*j+t*1.9+k*.38))),k%5? '#42747b':ice,1.6)})
v+=cat(358,724+24*(1-breath),1.24, paper)+fade(rise,txt(183,172,44,'由此可得以下结论',ice))
}
const [at,s]=cues.filter(x=>x[0]<=t).pop()
const n=Math.min(46,610/s.length)
v+=z(0,12*(1-g(at,at+.28)),txt(360-s.length*n/2,1110,n,s,fg))
return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">'+v+'</svg>'
}
