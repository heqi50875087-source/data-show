import React from 'react'
import {T,R,Dot,L,In,Pen,pi,tau,cos,sin,clamp,lerp,go,out,A,sum,prefix,fmt,at,xy,line,polar,arc,sector,ink} from './kit'
const Z=({children,...p})=><T a="middle" s={32} {...p}>{children}</T>
const outline=(points,c,w,p)=><Pen d={line(points)} {...{c,w,p}}/>
const scale=(x,y,a,b)=>v=>a+(v-x)/((y-x)||1)*(b-a)
const quant=(r,q)=>{const i=(r.length-1)*q,f=Math.floor(i);return lerp(r[f],r[Math.min(f+1,r.length-1)],i-f)}
const mapRank=(row,i)=>row.slice().sort((a,b)=>b-a).indexOf(row[i])
const order=(r,i)=>r.reduce((n,x,j)=>n+(x>r[i]||x===r[i]&&i>j?1:0),0)
function tiles(a,x,y,w,h){
 if(a.length===1)return [{...a[0],x,y,w,h}]
 const val=t=>sum(t.map(b=>b.val)),n=val(a)
 let i=1
 while(i<a.length-1&&val(a.slice(0,i))<n*.43)i++
 const left=a.slice(0,i),right=a.slice(i),p=val(left)/n
 return w>h?[...tiles(left,x,y,w*p,h),...tiles(right,x+w*p,y,w*(1-p),h)]:[...tiles(left,x,y,w,h*p),...tiles(right,x,y+h*p,w,h*(1-p))]
}
export function Chart({s,p,t,theme}){
 const {k,v,l,h,m,u}=s,{bg,fg,v:cs}=theme,n=v.length,hi=Math.max(...v),lo=Math.min(...v),tot=sum(v),max=Math.max(1e-12,hi), C=i=>s.seriesColors?.[i]||cs[i%cs.length]
 const step=(i,N=n)=>go(p,.29*i/N,.71,out), txt=x=>fmt(x)+(u==='%'?'%':'')
 const tick=(x,y,w=940)=><L x={x} y={y} X={x+w} Y={y} opacity={.38}/>
 const legend=(labels,vals=null,y=682)=>{
  const count=labels.length,d=960/count
  return labels.map((x,i)=><g key={i} transform={at(20+d*i,y)}><R w={d-14} h={9} r={4} c={C(i)}/><T y={50} max={d-17} s={33}>{x}</T>{vals&&<T y={101} s={40} max={d-14} w={400}>{txt(vals[i])}</T>}</g>)
 }
 if(k===1){
   const a=v[n-1],value=Number.isInteger(a)?Math.round(a*p):a*p
   return <g>{A(72,i=>{const angle=tau*i/72,d=254+(i%6?22:55)+10*cos(i*.4+t*2);return <Pen key={i} w={i%6?3:6} p={step(i,72)} c={C(Math.floor(i/18))} d={line([polar(500,360,251,angle),polar(500,360,d,angle)])}/>})}
    <Dot x={500} y={360} r={235} c={bg}/><Z x={500} y={413} s={184} max={880} w={250} stroke={bg} strokeWidth={11} paintOrder="stroke">{fmt(value)}</Z>
    <Z x={500} y={504} s={46} max={240}>{u}</Z><Z x={500} y={740} max={850} s={44}>{l[n-1]}</Z></g>
 }
 if(k===2){
   const w=960/n
   return <g>{[0,.25,.5,.75,1].map((d,i)=><L key={i} x={20} X={980} y={677-527*d} Y={677-527*d} opacity={i?.13:.65} strokeDasharray={i?'5 10':'0'}/>)}
    {v.map((x,i)=>{let h=527*x/max*step(i),cx=20+(i+.5)*w
     return <g key={i}><R x={cx-w*.36} y={677-h} w={w*.72} h={h} r={Math.min(11,w/6)} c={s.times?C(x===hi?0:1):C(i)}/>
     <Z x={cx} y={644-h} max={w*.92} s={45} opacity={go(step(i),.3,.5)}>{txt(x)}</Z><Z x={cx} y={738} s={36} max={w*.85}>{l[i]}</Z></g>})}</g>
 }
 if([3,4,5,6,7,8].includes(k)){
   if(k===3)return <g>{v.map((x,i)=>{let a=956*prefix(v,i)/tot,w=956*x/tot,u=step(i),y=lerp(142+i*55,218,u);return <g key={i}>
    <R x={22+a} y={y} w={w*u} h={225} r={2} c={C(i)}/>{w>82&&<Z x={22+a+w/2} y={353} s={54} max={w*.86} c={ink(C(i))} opacity={go(p,.74,.22)}>{txt(x)}</Z>}</g>})}{legend(l,v,538)}</g>
   if(k===4||k===5){
     const split=k===5,center=327, q=go(p,.12,.84),r=split?0:183
     return <g>{v.map((x,i)=>{
      const f=prefix(v,i)/tot,a=f*tau,b=(f+x/tot)*tau,mid=(a+b)/2
      const offset=split?(i===v.indexOf(hi)?29:6)*q:0
      const point=(u,far)=>{
       const [cx,cy]=polar(500,center,offset,mid),[x,y]=polar(cx,cy,far?276:r,u+.94*(1-q))
       return [lerp(51+u/tau*898,x,q),lerp(far?269:383,y,q)-sin(pi*q)*sin(u)*130]
      }
      const d=line([...A(67,j=>point(lerp(a,b,j/66),true)),...A(67,j=>point(lerp(b,a,j/66),false))])+'Z'
      return <path key={i} d={d} fill={C(i)} stroke={bg} strokeWidth={split?3:2}/>
     })}
     {!split&&<g opacity={go(q,.68,.32)}><Z x={500} y={309} s={45} max={228}>{l[v.indexOf(hi)]}</Z><Z x={500} y={404} s={100} max={292} w={310}>{txt(hi)}</Z></g>}
     {legend(l,v,634)}</g>
   }
   if(k===6)return <g>{A(100,i=>{let j=v.findIndex((_,j)=>i<prefix(v,j+1)),u=go(p,(i%10+Math.floor(i/10))/32,.37,out)
    return <Dot key={i} x={246+(i%10)*55} y={65+Math.floor(i/10)*55+80*(1-u)} r={23*u} c={C(j)}/>})}{legend(l,v,627)}</g>
   if(k===7){
    let d=960/Math.ceil(n/(n>4?2:1)),a=n>4?2:1
    return <g>{v.map((x,i)=>{let row=Math.floor(i/Math.ceil(n/a)),cx=20+(i%Math.ceil(n/a)+.5)*d,cy=row*350+([0,337,176][a]),R=Math.min(.46*d,a===2?126:245)*Math.sqrt(x/max)
     return <g key={i}><Dot x={cx} y={cy} r={R*step(i)} c={C(i)}/><Z x={cx} y={cy+12} opacity={go(p,.48,.28)} max={Math.min(d*.94,R*1.78)} w={600} s={41} c={ink(C(i))}>{txt(x)}</Z>
     <Z x={cx} y={a===2?cy+176:686} s={35} max={d*.87}>{l[i]}</Z></g>})}</g>
   }
   return <g>{tiles(v.map((val,i)=>({val,i})),22,60,964,673).map(({x,y,w,h,i,val})=><g key={i} transform={at(x+w/2,y+h/2,step(i))}>
    <R x={-w/2} y={-h/2} w={w-7} h={h-7} r={15} c={C(i)}/>{h>82&&w>58&&<g color={ink(C(i))}><Z y={-10} max={w*.86} s={Math.min(40,h*.22)}>{l[i]}</Z><Z y={Math.min(h*.31,90)} s={Math.min(93,h*.38)} max={w*.83} w={370}>{txt(val)}</Z></g>}</g>)}</g>
 }
 if(k===9){
   const w=792/h.length,d=628/l.length,high=Math.max(...m.flat(),1e-10)
   return <g>{h.map((z,i)=><Z x={183+w*(i+.5)} y={76} max={w-12} key={i}>{z}</Z>)}
    {m.map((r,i)=><g key={i}><T x={158} y={103+(i+.5)*d+11} max={140} a="end">{l[i]}</T>
     {r.map((x,j)=>{let u=step(i+j,h.length+l.length),q=x/high;return <g key={j} transform={at(183+w*(j+.5),103+d*(i+.5),u)}>
      <R x={-w/2} y={-d/2} w={w-6} h={d-6} r={8} c={fg} opacity={.07+.92*q}/>
      <Z y={Math.min(12,d*.24)} s={Math.min(38,d*.57)} max={w-16} c={q>.5?bg:fg}>{fmt(x)}</Z></g>})}</g>)}</g>
 }
 if(k===10||k===13||k===36){
   const N=h.length,M=m.length,dx=i=>(s.times[i]-s.times[0])/(s.times[M-1]-s.times[0]),x=i=>40+dx(i)*919
   const band=602/N,y=r=>64+(r+.5)*band
   if(k===10)return <g>{h.map((z,j)=>{const pts=m.map((r,i)=>[46+dx(i)*650,y(mapRank(r,j))])
     return <g key={j}>{outline(pts,C(j),13,p)}{pts.map(([x,y],i)=><Dot key={i} x={x} y={y} r={24*go(p,.84*dx(i),.16)} c={C(j)} stroke={bg} strokeWidth={5}/>)}<T x={751} y={pts.at(-1)[1]+12} max={220} opacity={go(p,.71,.29)}>{z}</T></g>})}
     <T x={22} y={741}>{l[0]}</T><T x={699} y={741} a="end">{l.at(-1)}</T></g>
   if(k===13){
    let pos=Math.min(M-1,p*(M-1)),i=Math.min(M-2,Math.floor(pos)),d=go(pos-i),mx=Math.max(...m.flat(),1e-8)
    return <g>{h.map((z,j)=>{const q=lerp(order(m[i],j),order(m[i+1],j),d),val=lerp(m[i][j],m[i+1][j],d),w=val/mx*633
     return <g key={j} transform={at(0,y(q))}><T x={177} a="end" y={12} max={155}>{z}</T><R x={195} y={-band*.33} w={w} h={band*.66} r={11} c={C(j)}/>
      <T x={w+208} y={12} max={154} opacity={1-sin(d*pi)**2}>{fmt(d<.5?m[i][j]:m[i+1][j])}</T></g>})}<Z x={500} y={743} s={44}>{l[Math.round(pos)]}</Z></g>
   }
   const high=Math.max(...m.map(sum)),Y=(i,j)=>341+((prefix(m[i],j)-sum(m[i])/2)/high)*511*step(i,M)
   return <g>{h.map((z,j)=><path key={j} d={line([...m.map((r,i)=>[x(i),Y(i,j)]),...m.map((r,i)=>[x(i),Y(i,j+1)]).reverse()])+'Z'} fill={C(j)} stroke={bg} strokeWidth={2}/>)}
   <T x={32} y={657}>{l[0]}</T><T x={970} y={657} a="end">{l.at(-1)}</T>{legend(h)}</g>
 }
 if([11,12,23,34].includes(k)){
   const a=k===23?m.map(r=>r[0]):s.times,b=k===12?Math.min(0,lo):lo
   const X=scale(Math.min(...a),Math.max(...a),126,941),Y=scale(b,hi,641,107),pts=v.map((q,i)=>[X(a[i]),Y(q)])
   const path=k===34?pts.flatMap((pt,i)=>i?[[pt[0],pts[i-1][1]],pt]:[pt]):pts
   const ends=Array.from(new Set([hi,(b+hi)/2,b]))
   const cursor=p*(n-1),index=Math.min(n-2,Math.floor(cursor)),g=cursor-index
   const head=[lerp(pts[index][0],pts[index+1][0],g),k===34&&g<1?pts[index][1]:lerp(pts[index][1],pts[index+1][1],g)]
   const exact=[...path.slice(0,k===34?2*index+1:index+1),head]
   return <g>{ends.map((z,i)=><g key={i}><T x={98} y={Y(z)+10} s={29} max={94} a="end">{fmt(z)}</T><L x={126} X={963} y={Y(z)} Y={Y(z)} opacity={.25} strokeDasharray="4 9"/></g>)}
     {k===12&&<path d={line([...exact,[head[0],641],[126,641]])+'Z'} fill={C(0)} opacity={.7}/>}
     <Pen d={line(exact)} c={C(0)} w={k===23?6:12}/>
     {pts.map(([x,y],i)=><Dot key={i} x={x} y={y} r={(n>50?4:k===23?19:12)*go(cursor+.3,i,.31)} c={C(i===n-1?1:0)} stroke={bg} strokeWidth={4}/>)}
     <Dot x={head[0]} y={head[1]} r={27+6*sin(4*t)} c={C(1)} opacity={.28}/><Dot x={head[0]} y={head[1]} r={15} c={C(1)}/>
     {k===23?<><T x={124} y={722}>{fmt(Math.min(...a))}</T><T x={942} y={722} a="end">{fmt(Math.max(...a))}</T><Z x={500} y={722}>X</Z></>:<>
     <T x={119} y={724} max={291}>{l[0]}</T><T x={963} y={724} max={291} a="end">{l[n-1]}</T>
     {n>3&&Math.abs(X(a[Math.floor((n-1)/2)])-534)<65&&<Z x={X(a[Math.floor((n-1)/2)])} y={724} max={183}>{l[Math.floor((n-1)/2)]}</Z>}</>}
   </g>
 }
 if([14,16,17,18,24,26,35].includes(k)){
  const a=k===17?v:m.flat(),side=[17,18,26].includes(k),d=583/n,mx=Math.max(...a.map(Math.abs),1e-8)
  const low=k===14?0:Math.min(...a),top=Math.max(...a), X=scale(low,top,234,951)
  return <g>{side&&<L x={562} X={562} y={83} Y={684} opacity={.7}/>}
   {v.map((x,i)=>{const yy=86+(i+.5)*d,g=step(i),[a,b,z]=m[i]||[x,0],w=359/mx
    return <g key={i} transform={at(0,yy)}>
     <T x={172} y={11} max={159} a="end" s={Math.min(d*.64,36)}>{l[i]}</T>
     {(k===14||k===16)&&n<=6&&<T x={k===14?221:216} y={-d*.292-6} s={Math.min(26,d*.198)} max={690} opacity={go(g,.4,.59)}>{txt(a)+(k===14?' / ':' → ')+txt(b)}</T>}
     {k===14?<><R x={217} y={-d*.25} w={740} h={d*.5} c={fg} opacity={.12}/><R x={217} y={-d*.25} w={740*a/mx*g} h={d*.5} c={C(a>=b?0:1)}/>
     <L x={217+740*b/mx} X={217+740*b/mx} y={-d*.37} Y={d*.37} w={8}/></>:
      k===17?<><R x={562+Math.min(0,x)*w*g} y={-d*.32} h={d*.64} w={Math.abs(x)*w*g} r={3} c={C(x<0?1:0)}/><T x={562+(x<0?19:-19)} a={x<0?'start':'end'} s={32} y={11} max={203}>{(x>0?'+':'')+txt(x)}</T></>:
      k===35?<R x={X(a)} y={-d*.29} w={(X(b)-X(a))*g} h={d*.58} c={C(i)} r={14}/>:
      k===16?<><L x={X(a)} X={lerp(X(a),X(b),g)} w={12} opacity={.65}/><Dot x={X(a)} y={0} r={21} c={C(0)}/><Dot x={lerp(X(a),X(b),g)} y={0} r={20} c={C(1)} stroke={bg} strokeWidth={3}/></>:
      k===24?<><L x={lerp(X(a),X(b),g)} X={lerp(X(a),X(z),g)} c={C(0)} w={10}/>{[b,z].map((q,j)=><L key={j} x={X(q)} X={X(q)} y={-20*g} Y={20*g} c={C(0)} w={7}/>)}<Dot x={X(a)} y={0} r={17} c={C(1)}/></>:
      <>{[a,b].map((q,j)=><R key={j} x={j?564:560-w*q*g} y={-d*.36} h={d*.72} w={w*q*g} c={C(j)} r={k===18?1:14}/>)}</>}
    </g>})}
    {k===17?<Z x={562} y={730}>0</Z>:k===18||k===26?<>{[0,1].map(j=><Z x={j?767:358} y={741} c={fg} key={j} max={310}>{h[j]+' '+fmt(Math.max(...m.map(r=>r[j])))+' 最高'}</Z>)}</>:
    <><T x={207} y={742} max={174}>{s.ends?s.ends[0]:fmt(low)}</T><T x={969} y={742} a="end" max={158}>{s.ends?s.ends[1]:fmt(top)}</T>
    {k===16&&[0,1].map(j=><g key={j}><Dot x={409+186*j} y={731} r={13} c={C(j)}/><T x={434+186*j} y={740} s={31} max={134}>{h[j]}</T></g>)}</>}</g>
 }
 if(k===15||k===25){
  const vals=v.map((x,i)=>({x,l:l[i]}));if(k===25)vals.sort((a,b)=>b.x-a.x)
  let y=0;const cumul=vals.map(({x})=>y+=x),d=923/n,Y=scale(Math.min(0,...cumul),Math.max(0,...cumul),626,105)
  const X=i=>49+d*(i+.5),D=cumul.map((x,i)=>[X(i),Y(x)])
  return <g>{tick(36,Y(0),935)}{vals.map(({x,l},i)=>{
    const y=k===25?0:cumul[i]-x
    const end=k===25?625-481*x/max*step(i):Y(y+x*step(i)),start=Y(y)
    return <g key={i}><R x={X(i)-.35*d} y={Math.min(end,start)} w={.7*d} h={Math.abs(start-end)} r={3} c={C(k===25?2:x<0?1:0)}/>
     {k===15&&i<n-1&&<L x={X(i)+d*.35} X={X(i)+d*.65} y={end} Y={end} strokeDasharray="4 6"/>}
     <Z x={X(i)} y={698} max={d*.88}>{l}</Z><Z x={X(i)} y={745} max={d*.88}>{fmt(x)}</Z></g>})}
   {k===25&&<><Pen d={line(D)} w={9} p={p} c={fg}/>{D.map(([x,y],i)=><Dot key={i} x={x} y={y} r={15*step(i)} c={C(1)}/>)}<T x={961} y={61} a="end" s={30}>累计占比 100%</T></>}
   </g>
 }
 if([19,20,21,22].includes(k)){
  const X=scale(lo,hi,192,960),d=565/m.length
  if(k===19){
   const n=Math.min(15,Math.max(4,Math.round(Math.sqrt(v.length)))),bins=Array(n).fill(0),w=888/n
   v.forEach(x=>bins[Math.min(n-1,Math.floor((x-lo)/(hi-lo||1)*n))]++)
   return <g>{bins.map((a,i)=>{let h=a/Math.max(...bins)*499*step(i,n)
    return <g key={i}><R x={58+w*i} y={654-h} w={w-6} h={h} r={4} c={C(a===Math.max(...bins)?1:0)}/><Z x={58+w*(i+.5)} y={633-h} max={w*.81}>{a}</Z></g>})}{tick(53,654,900)}<T x={48} y={716}>{fmt(lo)}</T><T x={960} y={716} a="end">{fmt(hi)}</T><Z x={500} y={717}>{n+' 个等宽组'}</Z></g>
  }
  return <g>{m.map((r,i)=>{
   const row=r.slice().sort((a,b)=>a-b),Y=84+(i+.5)*d,g=step(i,m.length),q=[0,.25,.5,.75,1].map(p=>X(quant(row,p))),spots=[]
   let pic=null
   if(k===20){
    const rad=Math.min(14,d*.39/Math.max(...row.map(a=>row.filter(b=>Math.abs(X(a)-X(b))<28).length)))
    row.forEach(x=>{
     let z=0,v=X(x),y=0;while(spots.some(([a,b])=>Math.hypot(a-v,b-y)<rad*2+.4)&&z<145){z++;y=(z%2?1:-1)*Math.ceil(z/2)*(rad*2+.5)}
     spots.push([v,y])
    })
    pic=spots.map(([x,y],j)=><Dot key={j} x={lerp(555,x,step(j,row.length))} y={y} r={rad*go(p,0,.3)} c={C(i)}/>)
   }else if(k===21){
    pic=<g transform={'translate('+q[2]+' 0) scale('+g+' 1) translate('+(-q[2])+' 0)'}>
     <L x={q[0]} X={q[4]} w={6}/>{[0,4].map(k=><L key={k} x={q[k]} X={q[k]} y={-23} Y={23} w={6}/>)}
     <R x={q[1]} y={-.22*d} w={q[3]-q[1]} h={.44*d} c={C(i)} r={6}/>
     <L x={q[2]} X={q[2]} y={-.25*d} Y={.25*d} c={fg} w={9}/></g>
   }else{
    const a=A(123,j=>sum(row.map(v=>Math.exp(-.5*((X(v)-192-j*768/122)/48)**2)))/row.length),high=Math.max(...a)
    pic=<path d={line([[192,d*.36],...a.map((q,j)=>[192+j*768/122,d*(.36-g*.88*q/high)]),[960,d*.36]])+'Z'} fill={C(i)} opacity=".91"/>
   }
   return <g key={i} transform={at(0,Y)}><T x={154} y={11} a="end" max={131}>{l[i]}</T>{pic}</g>
  })}{tick(191,682,772)}<T x={191} y={735}>{fmt(lo)}</T><T x={962} y={735} a="end">{fmt(hi)}</T>
  <Z x={576} y={736} s={30}>{k===21?'须线取最小值和最大值':k===22?'核密度，各组峰值对齐':'一点对应一个观测'}</Z></g>
 }
 if(k===27||k===30){
   const point=(i,r)=>polar(500,390,r,tau*i/n)
   return <g>{[.25,.5,.75,1].map((r,i)=>k===27?<Dot key={i} x={500} y={390} r={266*r} c="none" stroke={fg} strokeWidth={2} opacity={.31}/>:<Pen key={i} d={line(A(n,j=>point(j,r*266)))+'Z'} opacity={.29} w={2}/>)}
   {k===30&&<path d={line(v.map((x,i)=>point(i,2.66*x*step(i))))+'Z'} fill={C(0)} stroke={C(0)} fillOpacity={.48} strokeWidth={8}/>}
   {v.map((x,i)=>{let [a,b]=point(i,331),[cx,cy]=point(i,2.66*x*step(i))
     return <g key={i}>{k===27?<path d={sector(500,390,0,266*Math.sqrt(x/max)*step(i),(i-.48)*tau/n,(i+.48)*tau/n)} fill={C(i)}/>:<Dot x={cx} y={cy} r={14} c={C(1)}/>}
     <Z x={a} y={b+9} max={170} s={30}>{l[i]+' '+fmt(x)}</Z></g>})}</g>
 }
 if(k===28||k===29){
    const parts=m.map((r,i)=>r.map((z,j)=>[z,j]).filter(([z])=>z>0))
    return <g>{v.map((x,i)=>{
     const a=prefix(v,i)*tau/tot,b=a+x*tau/tot
     if(k===28){
      return <g key={i}>
       <path d={sector(500,328,94,207,a,lerp(a,b,step(i)))} fill={C(i)} stroke={bg} strokeWidth={4}/>
       {parts[i].map(([z,j],u)=>{const ang=a+prefix(m[i],j)*tau/tot,[cx,cy]=polar(500,328,255,ang+z*pi/tot)
        return <g key={u}><path d={sector(500,328,210,302,ang,ang+z*tau/tot*go(p,.19,.8))} fill={C(i)} fillOpacity={.6+.28*(u%2)} stroke={bg} strokeWidth={4}/>
         {z/tot>.075&&<Z x={cx} y={cy+9} opacity={go(p,.89,.11)} s={25} max={75} c={ink(C(i))}>{h[j]}</Z>}</g>})}</g>
     }
     const d=925/n,q=Math.sqrt(x/max),r=Math.min(d*.49,234)*q
     const w=sum(parts[i].map(([x])=>Math.sqrt(x))),size=Math.min(...v.map((z,i)=>Math.sqrt(z/max)/sum(parts[i].map(([x])=>Math.sqrt(x)))))*Math.min(d*.49,234)*.91
     return <g key={i} transform={at(37+(i+.5)*d,346,step(i))}>
     <Dot x={0} y={0} r={r} c={C(i)} fillOpacity={.25} stroke={C(i)} strokeWidth={4}/>
     {parts[i].map(([z,j],u)=>{const R=Math.sqrt(z)*size,cx=2*size*sum(parts[i].slice(0,u).map(([z])=>Math.sqrt(z)))+R-size*w
      return <g key={u}><Dot x={cx} y={0} r={R*.97} c={C(i)}/>{R>24&&<Z x={cx} y={8} s={24} max={1.6*R} c={ink(C(i))}>{h[j]}</Z>}</g>})}</g>
    })}{legend(l,v,632)}</g>
 }
 if(k===31||k===32){
  const right=h.map((x,j)=>sum(m.map(row=>row[j]))),w=560/tot
  if(k===31){
    const loc=(a,i)=>74+(6-a.length)*10+prefix(a,i)*w+i*20
    return <g>{m.map((r,i)=>r.map((x,j)=>{
      if(!x)return null
      const y=loc(v,i)+prefix(r,j)*w,z=loc(right,j)+sum(m.slice(0,i).map(row=>row[j]))*w,d=x*w
      const f=go(p,(i+j)*.21/(n+h.length),.78),X=211+574*f,b=lerp(y,z,f),u=211+294*f
      const path='M211 '+y+'C'+u+' '+y+' '+u+' '+b+' '+X+' '+b+'v'+d+'C'+u+' '+(b+d)+' '+u+' '+(y+d)+' 211 '+(y+d)+'Z'
      const reverse='M785 '+z+'C'+(785-294*f)+' '+z+' '+(785-294*f)+' '+lerp(z,y,f)+' '+(785-574*f)+' '+lerp(z,y,f)+'v'+d+'C'+(785-294*f)+' '+(lerp(z,y,f)+d)+' '+(785-294*f)+' '+(z+d)+' 785 '+(z+d)+'Z'
      return <path key={i+'-'+j} d={s.bridge?reverse:path} fill={C(j)} opacity={.6+.24*Math.sin(t*1.3-j+i)**2}/>
    }))}{[v,right].map((a,j)=>a.map((x,i)=>{
     let y=loc(a,i),height=x*w
     return <g key={j+'-'+i} opacity={s.bridge?(j?1:go(p,.42,.58)):(j?go(p,.52,.48):1)}>
     <R x={j?785:191} y={y} w={21} h={height} c={j?C(i):fg} r={3}/>
     <T x={j?821:177} y={y+height/2-6} max={157} a={j?'start':'end'} s={35}>{(j?h:l)[i]}</T>
     <T x={j?821:177} y={y+height/2+32} max={155} a={j?'start':'end'} s={30} w={370}>{fmt(x)}</T></g>
    }))}</g>
  }
  const angle=(a,i,q=0)=>.093+.042*i+((pi-.18-(a.length-1)*.042)/tot)*(prefix(a,i)+q)
  const pos=(b,a)=>polar(500,381,275,b?a:-a)
  const edge=(b,a,z)=>arc(500,381,271,b?a:-a,b?z:-z,18).map(xy).join('L')
  return <g>{m.map((row,i)=>row.map((x,j)=>{
    let q=prefix(row,j),u=sum(m.slice(0,i).map(r=>r[j])),a=angle(v,i,q),b=angle(v,i,q+x*step(j,h.length)),c=angle(right,j,u),d=angle(right,j,u+x*step(i)),E=edge(0,a,b),F=edge(1,d,c)
    return <path key={i+'-'+j} d={'M'+E+'Q500 381 '+F+'Q500 381 '+xy(pos(0,a))+'Z'} fill={C(j)} opacity={.68*p}/>
  }))}{[v,right].map((q,j)=>q.map((x,i)=>{
    let a=angle(q,i),b=angle(q,i,x),[tx,ty]=polar(500,381,336,(j?1:-1)*(a+b)/2)
    return <g key={j+'-'+i}><path d={sector(500,381,275,302,j?a:-a,j?b:-b)} fill={C(i)}/><T x={tx} y={ty+8} a={j?'start':'end'} max={132} s={29}>{(j?h:l)[i]}</T></g>
  }))}</g>
 }
 if(k===33){
  const d=612/n
  return <g>{v.map((x,i)=>{
   const a=734*x/max,b=734*(v[i+1]??x)/max,y=74+i*d
   return <g key={i} transform={at(509,y,step(i))}>
    <path d={line([[-a/2,0],[a/2,0],[b/2,d-7],[-b/2,d-7]])+'Z'} fill={C(i)}/>
    <Z y={d/2+10} s={39} max={Math.max(9,(a+b)*.42)} c={ink(C(i))}>{l[i]+'  '+fmt(x)}</Z></g>
  })}</g>
 }
 throw Error('未知图形 '+k)
}
