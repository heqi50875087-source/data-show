import React from 'react'
export const tau=Math.PI*2, pi=Math.PI, cos=Math.cos,sin=Math.sin
export const clamp=x=>Math.min(1,Math.max(0,x)),lerp=(a,b,x)=>a+(b-a)*x
export const smooth=t=>t*t*t*(10-15*t+6*t*t),out=x=>1-(1-x)**3
export const go=(t,s=0,d=1,e=smooth)=>e(clamp((t-s)/d))
export const A=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)),sum=a=>a.reduce((s,x)=>s+x,0),prefix=(v,j)=>sum(v.slice(0,j))
export const fmt=n=>Math.abs(n)>=1e9||Math.abs(n)<.01&&n!==0?n.toExponential(2):n.toLocaleString('en-US',{maximumFractionDigits:2})
export const at=(x=0,y=0,k=1)=>'translate('+x+' '+y+') scale('+k+')'
export const xy=p=>p.map(v=>+v.toFixed(3)).join(' '),line=a=>'M'+a.map(xy).join('L')
export const polar=(x,y,r,a)=>[x+r*sin(a),y-r*cos(a)]
export const arc=(x,y,r,a,b,n=64)=>A(n+1,j=>polar(x,y,r,lerp(a,b,j/n)))
export const sector=(x,y,r,R,a,b)=>line([...arc(x,y,R,a,b),...arc(x,y,r,b,a)])+'Z'
export const font='"Helvetica Neue","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",Arial,sans-serif'
export const song='"Songti SC","STSong","Noto Serif CJK SC","PingFang SC",serif'
export const mono='Menlo,Consolas,monospace'
export const span=t=>sum(Array.from(String(t),a=>a.charCodeAt(0)>255?1.02:/[A-Z%]/.test(a)?.8:/[ .,+i]/.test(a)?.39:.595))
export function T({x=0,y=0,s=36,max=1e4,w=480,c='currentColor',a='start',k=0,f=font,children,...more}){
 const size=Math.min(s,(max-Math.max(k,0)*String(children).length)/Math.max(.01,span(children)))
 return <text x={x} y={y} fill={c} fontFamily={f} fontWeight={w} fontSize={Math.max(1,size)} letterSpacing={k} textAnchor={a} {...more}>{children}</text>
}
export const L=({x=0,y=0,X=0,Y=0,c='currentColor',w=2,...more})=><line x1={x} y1={y} x2={X} y2={Y} stroke={c} strokeWidth={w} {...more}/>
export const R=({x=0,y=0,w,h,c='currentColor',r=0,...more})=><rect x={x} y={y} width={Math.max(w,0)} height={Math.max(h,0)} rx={r} fill={c} {...more}/>
export const Dot=({x,y,r,c='currentColor',...props})=><circle cx={x} cy={y} r={Math.max(r,0)} fill={c} {...props}/>
export const Pen=({d,w=6,p=1,c='currentColor',...props})=><path d={d} stroke={c} strokeLinecap="round" strokeLinejoin="round" strokeWidth={w} fill="none" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1-p} {...props}/>
export const In=({t,s=.1,d=.66,x=0,y=32,children})=>{const u=go(t,s,d,out);return <g opacity={u} transform={at(x*(1-u),y*(1-u))}>{children}</g>}
export const colors=[
 ['#1538E9','#FFFDEB','#DDFF45','#FF8DD3','#6FFEE1','#FF734D','#FAFAEF','#A995FF','#69CEFF','#FFCC4E','#F9BAFF'],
 ['#FFE948','#201247','#5A25EC','#FF4A26','#05877C','#FD80DB','#1971FB','#BB2904','#201247','#13BFC6','#DF33AC'],
 ['#D8FFEC','#103832','#00796A','#FC4522','#6035ED','#EA3B8E','#2250CB','#FF8D00','#075456','#BC2D80','#539A31'],
 ['#FF4826','#201134','#FFF297','#341A90','#72FFEF','#FFD1F6','#FDFBEC','#AAFF47','#151046','#52CCFF','#C499FF'],
 ['#5916D6','#FFFAF1','#FF8DDD','#7FFFE0','#FFE047','#FF6835','#EEFFD4','#6DBFFF','#C8AAFF','#BEFF00','#FFBAB1'],
 ['#FFF8EA','#142346','#1744E8','#FD492C','#008974','#AD22BD','#EFA319','#231E65','#CE3D69','#2582B2','#598123']
].map(([bg,fg,...v])=>({bg,fg,v}))
export const ink=c=>{const [r,g,b]=c.slice(1).match(/../g).map(s=>parseInt(s,16));return r*.27+g*.61+b*.12>148?'#141338':'#FFFCED'}
export const pad=n=>String(n).padStart(2,'0')
export function Mark({t=0,x,y,c,z=1}){
 return <g transform={at(x,y,z)}>{A(3,i=><R key={i} x={12*i} y={-21+7*sin(t*2.7-i*1.5)} w={8} h={25} r={4} c={c} transform="skewX(-17)"/>)}
 <T x={55} y={6} w={650} s={34} k={1}>秀数</T><T x={141} y={5} s={30} w={390} k={-.4}>Data Show</T></g>
}
