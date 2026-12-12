export const words=[[0,'为了今晚看书，','我买了盏阅读灯。'],[3.3,'等它发货，','顺手开了一局。'],[6.4,'等队友上线，','又刷了条视频。'],[9.4,'再一抬头，','灯都发货了。'],[12.3,'我真的翻开了书。',''],[14.7,'同一行，读了三遍。',''],[17.4,'我脑子里只剩一句话。',''],[19.6,'“怎么又只有我看不懂？”',''],[22.6,'手一滑。','那口气，松了。'],[25.3,'有时，拖延先帮我们','躲开了那句责备。'],[28.1,'书还在那一行。','']]
export function frame(t,id=0,power=1,sub=true){
const ink='#14202c',paper='#faeacb',hot='#eb7250',blue='#537fa4',green='#9ccbb2',sun='#ffcc80',sin=Math.sin,cos=Math.cos
const g=(a,b)=>{let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const many=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
const c=(x,y,r,a)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/>`
const b=(x,y,w,h,a,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}" rx="${r}"/>`
const l=(d,a,w=0)=>`<path d="${d}" fill="${w?'none':a}" stroke="${w?a:'none'}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const z=(x,y,v,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${v}</g>`
const txt=(x,y,n,v,a=paper)=>v?`<text x="${x}" y="${y}" font-size="${n}" fill="${a}" font-family="PingFang SC,sans-serif" font-weight="600">${v}</text>`:''
const center=(v,y,n=44,a=paper)=>txt(360-v.length*n/2,y,n,v,a)
const fade=(a,v)=>a<=0?'':`<g opacity="${a}">${v}</g>`
const dot=(x,y,r,a)=>c(x,y,r*2,a+'22')+c(x,y,r,a)
const ease=g(17,21)-g(22.4,23.4),look=g(11,13)-g(22,23),blink=Math.pow(Math.max(0,cos(t*2.4)),80)
function face(mood){
return z(0,0,l('M-65 -60 Q-110 -183 -33 -115 Q-4 -107 0 -81 Q86 -180 72 -73Z',paper)+b(-105,-91,210,172,paper,82)+c(-66,20,16,'#f4b08b')+c(77,20,14,'#f4b08b')+[-38,49].map(x=>l(`M${x+10+look*20*((t%1)-.5)} 0v${15*(1-blink)+1}`,ink,10)+l(`M${x-8} -21l29 ${(x<0?1:-1)*mood*13}`,ink,5)).join('')+l(`M-9 36q15 ${13-27*mood} 30 0`,ink,5),1,5*sin(t*2)+mood*9)}
let v=b(0,0,720,1280,ink),cap=''
if(id>=4){
const a=g(2,id===5?5:8),u=t*2.65
if(id===7){
const point=q=>{let rad=175+a*(3*q-53);return [360+rad*cos(q),525+rad*(1-.58*a)*sin(q)-a*(q-9)*24*power]}
const end=2*Math.PI+Math.min(4*Math.PI,Math.max(0,t-2)*1.65)
v+=many(188,k=>{let q=k/10;if(q>end)return '';return l('M'+point(q)+'L'+point(q+.106),k<63?blue:k<126?green:sun,5)})
v+=many(3,k=>{let q=k*Math.PI*2;if(q>end)return '';return dot(...point(q),11,paper)})+dot(...point(end),17,hot)
cap=t<3?'又回到这里了。':t<7?'这次，我知道卡在哪儿。':'再绕一圈，也能多懂一点。'
}else if(id===4){v+=many(2,k=>b(104,374+k*250,510,15,'#314352',8)+b(104,374+k*250,510*(k?g(2,2+3*power):g(0,.6)),15,k?green:blue,8)+txt(104,344+k*250,37,k?'读懂一句':'松一口气'));cap='两件事，有不同的速度。'}
else if(id===5){v+=many(6,k=>z(360,530,b(-53,-65-148*a,106,188,k%2?blue:hot,53),power,k*60+u*4))+z(360,530,face(1-a),.65);cap='这里面，有一点怕。'}
else{v+=many(36,k=>{let r=250*power*(1-g(k*.055,3+k*.055));return b(196+k%6*56+r*cos(k*7),352+Math.floor(k/6)*56+r*sin(k*7),46,46,k%3?green:sun,9)});cap='把零碎的理解，拼起来。'}
v+=center(cap,1050,36)
}else{
const shift=g(3,3.6),game=g(6,6.6),book=g(11.5,12.5),back=g(22.2,23)-g(27.5,28.4)
const sky=book? '#344766':'#415e76'
v+=b(0,0,720,816,sky)+b(55,95,610,526,ink,160)+c(490,254,88,sun)+many(44,k=>c(115+k*173%480,152+k*83%392,1.2+k%3,'#fff2cd'))+many(13,k=>b(66+k*45,363+k*79%132,43,235,'#243645'))+b(54,592,614,32,'#243645',10)
v+=l('M0 0H217Q177 204 93 412L163 818H0Z','#a85848')+l('M720 0H600Q607 206 686 400L622 818H720Z','#a85848')
v+=fade(ease,l('M0 0L350 900H0Z',hot)+l('M720 0L387 900H720Z',hot))
let lean=40*look+32*ease
v+=z(336,588+lean+5*sin(t*3),b(-135,21,270,249,hot,97)+face(ease)+l('M-81 78Q0 116 84 78',sun,20)+l('M-87 121L-155 221M88 124L164 216',hot,55),1.22)
v+=b(0,846,720,434,ink)+b(0,800,720,94,'#94614d')+b(0,800,720,13,'#d8a475')
let open=book
v+=z(348,817,l('M0 7Q-94 -36 -213 3L-173 -83Q-72 -123 0 -79Q83 -127 172 -83L211 3Q98 -37 0 7Z',paper)+l('M0 -79V6','#bd9160',3)+many(8,k=>l(`M${k%2?24:-145} ${-70+Math.floor(k/2)*14}h116`,k===2?hot:'#aa947e',4)),.6+.42*open)
const progress=(t-14.7)%1
v+=fade(g(14.4,15)-g(17.4,18),dot(198+112*progress,758,9,hot))
const phone=1-book+back
v+=z(437+150*book-150*back,842-132*phone,b(-73,-115,146,231,ink,24)+b(-62,-102,124,201,blue,16)+many(3,k=>b(-48,-86+k*60,96,48,k%2?green:sun,8))+fade(phone,c(-69,42,26,paper)+c(71,44,26,paper)),.53+.54*phone,13-103*(1-phone)+8*sin(t*4)*phone)
const panel=b(-159,-114,318,228,paper,35)
const lamp=l('M-58 56H54M0 56V-46',ink,12)+l('M-64 -14L-29 -79H31L66 -14Z',hot)+c(0,2,13,sun)
const pad=b(-112,-55,224,110,ink,55)+l('M-76 0h44M-54 -22v44',paper,13)+c(56,-10,14,hot)+c(82,14,11,green)
const clips=many(3,k=>{let y=(k*72+t*137)%216-108;return Math.abs(y)<81?b(-121,y-28,242,56,k%2?blue:hot,16)+l(`M-90 ${y-13}l22 13 -22 13Z`,paper):''})
let scale=(1-book+back)*(.96+.04*sin(t*5))
v+=z(353,279,panel+fade(1-shift,lamp)+fade(shift-game,pad)+fade(game-g(9.2,9.6)+back,clips)+fade(g(9.2,9.6)-back,txt(-111,14,36,'订单已发货',ink)),scale,4*sin(t*3)*power)
v+=fade(ease,z(350,293,many(8,k=>l(`M${-151+k*6} ${sin(k)*45}Q${-80+cos(t*4+k)*120} -174 75 4T133 28Q-21 167 -123 -14`,hot,4))))
v+=fade(g(6.4,7)-g(9.2,9.5),z(126,337,c(0,0,58,paper)+l('M0 0v-40',ink,5)+z(0,0,l('M0 0v-36',hot,5),1,t*460)+c(0,0,6,ink)))
let [at,s,h]=words.filter(a=>a[0]<=t).pop()
if(sub)v+=fade(.25+.75*g(at,at+.18),center(s,1027,Math.min(49,626/s.length))+center(h,1104,48,t>22?green:sun))
}
return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">'+v+'</svg>'
}
