import React from 'react'
import {AbsoluteFill,useCurrentFrame} from 'remotion'
import {Chart} from './Charts'
import {Mark,T,R,Dot,L,In,Pen,pi,tau,cos,sin,clamp,lerp,go,out,A,sum,prefix,fmt,at,xy,line,polar,arc,sector,ink,colors,pad,mono,song,span} from './kit'
import {Editorial} from './Intro'
// Each reveal follows the geometry of the incoming graphic.
export function gate(id,p,W,H) {
 if(p>=1)return 'M-2 -2H'+(W+3)+'V'+(H+3)+'H-2Z'
 if(p<=0)return 'M0 0Z'
 const d=Math.hypot(W,H),x=W/2,y=H/2
 if(id===0)return line(A(100,j=>polar(x,y,d*.57*p*(1+.18*sin(6.28*j/20-4*p)*(1-p)),j*tau/100)))+'Z'
 if(id===1)return A(10,i=>{const w=W/10+2,k=clamp((p-.12*sin(pi*i/9))/.88),h=(H+10)*k,a=i*W/10-1,b=i%2?H-h:-2
  return 'M'+a+' '+b+'h'+w+'v'+(h+3)+'h-'+w+'Z'}).join('')
 if(id===2)return line([[-2,H+4],...A(99,i=>[i*(W+6)/98-3,H+211-p*(H+422)+(sin(7*i/98-6*p)*164+sin(12*i/98+8*p)*43)*sin(pi*p)]),[W+5,H+5]])+'Z'
 if(id===3)return sector(x,y,0,d*.6,-.5*pi,-.5*pi+tau*p,100)
 if(id===4){let z=lerp(-H*.41,W+10,p);return line([[-3,-3],[z+H*.4,-3],[z,H+4],[-3,H+4]])+'Z'}
 const a=(W+10)*p
 return line([[-4,-2],...A(66,i=>[a-3+sin(pi*p)*(cos(i/65*pi*2)*111-i/65*111),i/65*(H+8)-4]),[-4,H+4]])+'Z'
}
function Guide({s,t,V,v}){
 const X=V?75:104
 return <g><In t={t}><T x={X} y={V?225:208} s={V?64:66} w={430}>用秀数，选一个编号</T>
 <T x={V?997:1812} y={V?226:204} a="end" f={mono} s={V?39:45}>{s.codes[0].id+' — '+s.codes[17].id}</T></In>
 {s.codes.map(({id,name,verb},i)=>{
 const j=V?i:i%9,x=X+(V?0:Math.floor(i/9)*885),y=V?312+j*76:315+j*76
 return <In key={id} t={t} s={.25+i*.053} d={.69} y={18}>
 <L x={x} X={x+(V?928:820)} y={y-48} Y={y-48} opacity={.35}/>
 <T x={x} y={y} s={V?36:31} c={v[0]} w={600} f={mono}>{id}</T>
 <T x={x+(V?90:73)} y={y} s={V?40:36} max={V?288:246} w={560}>{name}</T>
 <T x={x+(V?410:340)} y={y} s={V?35:31} max={V?524:476} w={390}>{verb}</T></In>})}</g>
}
function Plot({p,s,i,t,theme}){
 const V=p.format==='vertical',W=p.width,H=p.height,{k,claim,note,title,u}=s
 const {bg,fg,v}=theme,d=s.frames/p.fps
 const r=clamp((t-(i?.37:.1))/(d*.63)),motion= k===13?r:k===11||k===23||k===34?go(r,0,1,x=>x*x*(3-2*x)):go(r,0,1,x=>x*x*(3-2*x))
 const number=/^[-+\d.,% ]+$/.test(claim),intro=p.mode==='intro',gal=p.mode==='gallery'
 const caption=intro?{3:'第 8 周比第 1 周多借了 6,000 册',4:'同期借书人数只增加了 500 人',6:'每 100 册里，科普书占 42 册',7:'最宽的一条带，连着少儿馆和科普书'}[i]:''
 const hd=gal?s.chart:title
 const sub=gal?title+(u?'  /  '+u:''):s.chart+(u?'  /  '+u:'')
 const left=V?74:103,sy=V?263:262
 const max=V?908:672
 const top=V?676:160
 const set=V?.96:1.03
 const keyClaim=k===1&&!gal&&!s.view?note:claim
 return <g>
   <In t={t} s={.07}><T x={left} y={sy-46} w={530} k={1} s={V?35:30} max={max}>{sub}</T></In>
   <In t={t} s={.15}><T x={left-5} y={sy+(V?84:83)} s={V?99:84} max={max} w={520} f={k===4||k===31?song:undefined}>{hd}</T></In>
   <In t={t} s={.36} d={1.13} y={69}><T x={left-5} y={V?526:574} s={number?V?190:185:V?121:100} w={number?260:410} max={max} k={number?-4:0}>{keyClaim}</T></In>
   <In t={t} s={.56} y={17}><T x={left} y={V?621:679} max={max} s={V?42:36} w={425}>{k===1&&!gal&&!s.view?claim:note}</T></In>
   {!V&&<><L x={left} X={748} y={754} Y={754} opacity={.39}/><T x={left} y={827} max={658} s={31}>{gal?s.reason:caption||s.ref.split('!')[0]}</T></>}
   <g transform={at(V?59:821,top,set)}><Chart s={s} p={motion} t={t} theme={theme}/></g>
   {V&&<In t={t} s={.9} y={30}><L x={78} X={981} y={1496} Y={1496} opacity={.44}/><T x={79} y={1592} max={887} s={47} w={510}>{caption||s.ref.split('!')[0]}</T></In>}
 </g>
}
export function Frame({p,i,t}){
 const s=p.shots[i],theme=colors[s.tone],{bg,fg,v}=theme,W=p.width,H=p.height,V=W<H,ext=V?76:104, y=V?113:99
 const gallery=p.mode==='gallery',intro=p.mode==='intro'
 return <g color={fg}>
 <R w={W} h={H} c={bg}/>
 <g opacity={.095} transform={at(V?997:1760,V?350:154)}>
 {A(9,j=><Pen key={j} c={fg} w={2.2} d={line(arc(0,0,204+j*19,1+sin(t*.42)*.45,5.5+.2*cos(t*.4)))}/>)}</g>
 {s.card==='index'?<Guide {...{s,t,V,v}}/>:s.card?<Editorial {...{p,i,s,t,theme,V,W,H}}/>:<Plot {...{p,i,s,t,theme}}/>}
 <Mark x={ext} y={y} t={t} z={V?1.23:1.01} c={v[0]}/>
 <T x={W-ext} y={y+2} a="end" s={V?31:26} w={450} f={mono} k={1.5}>{(gallery?'MOTION ':intro?'HOW TO ':'STORY ')+pad(i+1)+' / '+pad(p.shots.length)}</T>
 <T x={ext} y={H-(V?169:61)} max={V?626:1175} s={V?30:26} w={440}>{p.demo?(gallery?'模拟数据　图表用法演示':intro?'暑期阅读节　模拟数据':s.card==='index'?'指令速查　暂停可读':'模拟数据　'+s.ref):s.ref}</T>
 <g transform={at(W-ext-(V?217:371),H-(V?184:75))}><R w={V?217:371} h={7} r={3} opacity={.28}/><R w={(V?217:371)*(s.start+t*p.fps)/p.frames} h={7} r={3} c={v[0]}/></g>
 </g>
}
// The category arc and destination bar share the same labels AND exact shares.
function RingToFlow({p,i,t,prev,s,next}){
 const V=p.width<p.height, q=go(t,0,1.12),z=V?.96:1.03
 const a=prev.v
 return <g>
   <R w={p.width} h={p.height} c={colors[s.tone].bg}/>
   {t<.58&&<g opacity={1-go(t,0,.56)}><Frame p={p} i={i-1} t={prev.frames/p.fps+t}/></g>}
   <g opacity={go(t,.55,.49)}>{next}</g>
   <g transform={at(V?59:821,V?676:160,z)}>
    {a.map((x,j)=>{
     const point=(f,ex)=>{
      const u=(prefix(a,j)+f*x)/100
      const [X,Y]=polar(500,327,ex?276:183,u*tau)
      const wave=sin(pi*q)
      return [lerp(X,ex?806:785,q)-wave*(142*cos(pi*f)+80*sin(j)),lerp(Y,74+(6-a.length)*10+20*j+u*560,q)+wave*75*cos(j+f*pi)]
     }
     const d=line([...A(79,r=>point(r/78,true)),...A(79,r=>point(1-r/78,false))])+'Z'
     return <path key={j} d={d} fill={s.seriesColors[j]} stroke={colors[prev.tone].bg} strokeWidth={2*(1-q)}/>
    })}</g></g>
}
export function Canvas({p,frame}){
 const W=p.width,H=p.height,i=Math.max(0,p.shots.filter(s=>s.start<=frame).length-1),s=p.shots[i],t=(frame-s.start)/p.fps
 const u=i?go(t,0,.66):1,prev=p.shots[i-1],next=<Frame {...{p,i,t}}/>
 return <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={'0 0 '+W+' '+H} style={{width:'100%',height:'100%',display:'block'}} data-frame={frame} data-scene={i}>
 {s.bridge&&t<1.12?<RingToFlow {...{p,i,t,prev,s,next}}/>:u===1?next:<>
  <Frame p={p} i={i-1} t={prev.frames/p.fps+t}/>
  {[.081,.036].map((a,j)=><path key={j} fill={colors[s.tone].v[j]} d={gate(s.cut,clamp(u+a*sin(pi*u)),W,H)}/>)}
  <clipPath id="reveal"><path d={gate(s.cut,u,W,H)}/></clipPath>
  <g clipPath="url(#reveal)">{next}</g></>}
 </svg>
}
export function Film({plan}){const frame=useCurrentFrame();return <AbsoluteFill><Canvas p={plan} frame={frame}/></AbsoluteFill>}
