import fs from 'node:fs'
import {words,frame} from './scene.mjs'
const fmt=t=>new Date(t*1000).toISOString().slice(11,23).replace('.',',')
fs.writeFileSync('Weather.srt',words.map(([t,a,b],i)=>(i+1)+'\n'+fmt(t)+' --> '+fmt(words[i+1]?.[0]??30)+'\n'+a+(b?'\n'+b:'')+'\n').join('\n'))
function app(){
const $=id=>document.getElementById(id)
const start=[0,0,6,13,0,0,0,0],dur=[30,6,6,6,6,6,6,10]
let playing=true,last=performance.now(),prev=-1
function tick(now){
const id=+$('m').value,s=$('s')
if(prev!==id){s.value=0;s.max=dur[id]*30-1;prev=id}
if(playing&&now-last>=33.33){s.value=(+s.value+Math.floor((now-last)*.03))%(+s.max+1);last=now-(now-last)%(1000/30)}
const t=start[id]+s.value/30
$('art').innerHTML=frame(t,id,+$('p').value,$('sub').checked)
if($('voice').checked&&id===0){
 const w=words.filter(w=>w[0]<=t).pop()
 if(w[0]!==tick.last){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w.slice(1).join(''));u.lang='zh-CN';u.rate=1.2;speechSynthesis.speak(u);tick.last=w[0]}
}
requestAnimationFrame(tick)}
$('s').oninput=()=>playing=false
$('play').onclick=()=>{playing=!playing;if(!playing)speechSynthesis.cancel()}
$('voice').onchange=()=>{speechSynthesis.cancel();tick.last=-1}
requestAnimationFrame(tick)
}
fs.writeFileSync('Weather.html',`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{color:#eddec1;background:#101821;text-align:center;font:15px system-ui}svg{width:100%;height:74vh}input,select,button{accent-color:#ed8254;padding:7px}#s{width:80vw}</style><div id=art></div><input id=s type=range min=0><br><select id=m>${['导演样片','01 场景变化','02 时间压缩','03 受阻','04 两种反馈','05 情绪展开','06 结晶','07 循环到螺旋'].map((x,i)=>'<option value='+i+'>'+x+'</option>').join('')}</select><button id=play>播放 / 暂停</button><label><input type=checkbox id=sub checked>字幕</label><label><input type=checkbox id=voice>系统试读</label><br>运动幅度<input type=range min=.7 max=1.2 step=.05 value=1 id=p><script>const words=${JSON.stringify(words)}; ${frame.toString()};(${app.toString()})();</script>`)
