"""Data-bound editorial choices for additive actual/target tables."""
import json,math
from pathlib import Path
from analyze import NAMES,require,display
def enrich(s):
    k,rows,names,u=s['k'],s['m'],s['l'],s['u']
    def delta(v):
        return ('+' if v>0 else '')+display(v)+(' 个百分点' if u=='%' else u)
    if k==16:
        diff=[b-a for a,b in rows];idx=max(range(len(diff)),key=lambda i:abs(diff[i]))
        a,b=rows[idx]
        s.update(claim=names[idx]+' '+delta(diff[idx]),note=s['h'][0]+' '+display(a)+u+' → '+s['h'][1]+' '+display(b)+u)
    if k==14:
        gap=[a-b for a,b in rows];i=gap.index(min(gap))
        if gap[i]<0:s.update(note=names[i]+' 还差 '+display(-gap[i])+(' 个百分点' if u=='%' else u)+'　短线为目标')
    if k==13:
        high=max(s['v']);tops=[s['h'][i] for i,v in enumerate(s['v']) if v==high]
        s.update(claim='、'.join(tops)+' '+display(high)+u,note=names[-1]+(' 并列最高' if len(tops)>1 else ' 交付量最高' if '交付' in s['title'] else ' 数值最高'))
    return s
def direct(src,file,themes,motions):
    require(len(src)==1 and src[0]['k']==14,'编排文件要求仅选择一张分类、实际、目标的表')
    s=src[0];l=s['l'];m=s['m'];u=s['u']
    raw=json.loads(Path(file).read_text(encoding='utf8'))
    require(isinstance(raw,dict) and raw.get('additive') is True and u not in ('%','百分点'),'须先核实分组互斥且可加，百分率不能加总')
    rows=raw.get('scenes');require(isinstance(rows,list) and 1<=len(rows)<=12,'需要 1 至 12 个镜头')
    A,B=[math.fsum(r) for r in zip(*m)];g=[a-b for a,b in m];net=math.fsum(g)
    result=[]
    for o in rows:
        require(isinstance(o,dict) and not set(o)-set('view title claim note tone cut'.split()),'检查编排字段')
        z=o.get('view')
        require(z in ['total','net','rate','actual','target','compare','gaps','bridge','share'],'view 不可识别')
        k={'total':1,'net':1,'rate':1,'actual':2,'target':2,'compare':14,'gaps':17,'bridge':15,'share':4}[z]
        v=s['v'];labels=l;unit=u;mat=[];h=[];why=''
        if k==1:
            require(z!='rate' or B>0,'总目标为零，不能算完成率')
            if z=='total':value=A;why='实际合计'
            elif z=='net':value=net;why='实际合计 − 目标合计'
            else:value=A/B*100;why='实际合计 ÷ 目标合计';unit='%'
            v=[value];labels=[why]
        elif z=='compare':h=s['h'];mat=m;why='分项与目标逐项比对'
        elif z=='share':
            require(A>0 and len(l)<=6,'圆环需总量为正，至多六类')
            v=[100*x/A for x in v];unit='%';why='实际分项 ÷ 实际合计'
        elif z=='target':v=[b for a,b in m];why='分项目标'
        elif z in ('bridge','gaps'):v=g;why='每项实际 − 每项目标'
        else:why='分项实际'
        for f in ('title','claim','note'):
            require(isinstance(o.get(f),str) and 0<len(o[f].strip())<40,'每镜需要简短的 title、claim、note')
        tone=o.get('tone');cut=o.get('cut')
        require(all(type(i)==int and 0<=i<=5 for i in (tone,cut)),'每镜给出 0 至 5 的 tone 和 cut')
        result.append(dict(k=k,chart=NAMES[k],reason=why,ref=s['ref'],options=[k],l=labels,h=h,m=mat,u=unit,v=v,view=z,
                           **{f:o[f] for f in ('title','claim','note','tone','cut')},palette=themes[tone],transition=motions[cut]))
    return result

def copy_checks(shots,fmt='wide'):
    """Warn about copy that will auto-shrink. Never edit the author's words."""
    issues=[]
    for j,s in enumerate(shots,1):
        for key,name,n in [('title','标题',8),('claim','主句',16),('note','补充句',20)]:
            val=s[key];chars=len(val.strip())
            if chars>n:
                issues.append(f'第 {j} 镜{name}有 {chars} 字，建议不超过 {n} 字。画面会自动缩字，请在投影或手机上检查，原文已保留。')
    return issues
