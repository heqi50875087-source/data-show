"""秀数 • 离线读表、约束检查和选图。单元格永远只作为数据。"""
import re, math, datetime as dt, csv, zipfile, unicodedata, statistics as stats
from pathlib import Path

NAMES=['','滚动数字','并列柱形','百分比堆叠条','圆环','分离饼图','百分格点阵','面积气泡','矩形树图','热力矩阵','名次轨迹','折线','累计面积','动态竞速条','目标子弹图','瀑布图','哑铃图','双向偏差条','双侧人口塔','直方图','蜂群图','箱线图','山脊图','散点轨迹','误差区间图','帕累托图','发散堆叠图','玫瑰图','旭日图','包含圆图','雷达图','桑基图','弦图','转化漏斗','阶梯图','甘特图','流图']
def require(cond,msg):
    if not cond: raise ValueError(msg)
def norm(x):
    return unicodedata.normalize('NFKC',str(x if x!=None else '')).strip()
def label(x):
    if isinstance(x,dt.date):return x.strftime('%Y-%m-%d')
    return norm(x)
def col(i):
    return (col((i-1)//26) if i>26 else '')+chr(65+(i-1)%26)
def display(n):
    s=f'{n:,.2f}'.rstrip('0').rstrip('.')
    return s if abs(n)>=.01 or n==0 else f'{n:.3g}'
def num(x):
    s=norm(x).replace('−','-').strip().rstrip('%')
    if re.fullmatch(r'[-+]?\d{1,3}(,\d{3})+(\.\d+)?',s):s=s.replace(',','')
    try:q=float(s)
    except:raise ValueError('数值列有空格、空值或混合文本')
    require(math.isfinite(q) and abs(q)<=1e15,'超出可绘制的数值范围')
    return q
def unit(h):
    r=re.search(r'\(([^()]{1,9})\)$',h)
    return r.group(1) if r else ''
def base(h):
    return re.sub(r'\([^()]{1,9}\)$','',h)
def datekey(s):
    s=norm(s)
    m=re.fullmatch(r'(\d{4})[-./年](\d{1,2})(?:[-./月](\d{1,2})日?|月)?',s)
    if m:
        y,a,b=m.groups(); y=int(y); a=int(a)
        require(1<=a<=12,'月份超界')
        if b:return ('d',dt.date(y,a,int(b)).toordinal())
        return ('ym',y*12+a)
    m=re.fullmatch(r'(\d{4})年?[Qq季]([1-4])',s)
    if m:return ('yq',int(m[1])*4+int(m[2]))
    m=re.fullmatch(r'第?(\d{1,4})(年|月|日|周|天|季度|时|点|期|小时)?',s)
    if m:return (m[2] or 't',int(m[1]))
    m=re.fullmatch(r'[Qq]([1-4])',s)
    if m:return ('q',int(m[1]))
    raise ValueError('时间格式不明确，请用年度、月份、日期或第几周')
def read_book(file):
    p=Path(file); ext=p.suffix.lower()
    require(p.is_file() and p.stat().st_size<=24*2**20,'文件不存在或大于 24 MiB')
    if ext=='.csv':
        with p.open(encoding='utf-8-sig',newline='') as f:
            yield p.stem,list(csv.reader(f)),None
        return
    require(ext in ('.xlsx','.xlsm'),'支持 .xlsx、.xlsm 和 UTF-8 CSV')
    import openpyxl
    with zipfile.ZipFile(p) as z:require(sum(i.file_size for i in z.infolist())<128*2**20,'工作簿解压体积过大')
    # 双读可排除没有缓存的公式，不执行宏或外部链接。
    a,b=[openpyxl.load_workbook(p,data_only=q,keep_links=False,read_only=False) for q in (True,False)]
    try:
        for s in a.worksheets:
            if s.sheet_state!='visible':continue
            try:
                require(s.max_row<=20001 and s.max_column<=60,'每张表最多 2 万行、60 列')
                require(not s.merged_cells.ranges,'合并单元格需先整理成单行表头')
                require(not any(d.hidden for d in [*s.row_dimensions.values(),*s.column_dimensions.values()]),'有隐藏行列，请先提供可公开的明细')
                rows=[];cache=False
                for row in s:
                    r=[]
                    for cell in row:
                        v=cell.value
                        require(cell.data_type!='e',cell.coordinate+' 有错误值')
                        if b[s.title][cell.coordinate].data_type=='f':
                            require(v is not None,cell.coordinate+' 公式无缓存，需重算保存');cache=True
                        if isinstance(v,(int,float)) and '%' in cell.number_format:v=str(round(100*v,10))+'%'
                        r.append(v)
                    rows.append(r)
                yield s.title,rows,'采用 Excel 最近保存的公式缓存，请确认已重算' if cache else None
            except ValueError as e:yield s.title,[],'!'+str(e)
    finally:a.close();b.close()

def parse(name,raw):
    nonempty=[(i+1,row) for i,row in enumerate(raw) if any(norm(z) for z in row)]
    require(len(nonempty)>=2,'缺表头或明细')
    top,head=nonempty[0];end=nonempty[-1][0]
    require(end-top+1==len(nonempty),'中间含空行，疑有多张明细表')
    a=min(i for i,c in enumerate(head) if norm(c)); b=max(i for i,c in enumerate(head) if norm(c))+1
    h=list(map(norm,head[a:b]))
    require(1<=len(h)<=60 and all(h) and len(set(h))==len(h),'表头重复、缺失或过宽')
    require(not re.search('姓名|身份证|电话|手机|证件号|邮箱|住址|学号|读者证|工号|微信|卡号|密码|账号|phone|e.mail|address|passport',''.join(h),re.I),'疑有个人标识或隐私，请先汇总并脱敏')
    rows=[r[a:b] for i,r in nonempty[1:]]
    require(all(not any(norm(v) for v in r[:a]+r[b:]) for i,r in nonempty) and all(len(r)==len(h) and all(norm(c) for c in r) for r in rows),'有空值、列错位或表头外数据，未自动补零')
    require(not any(re.search(r'(?<!\d)1[3-9]\d{9}(?!\d)|[\w.-]+@[\w.-]+\.\w+|(?<!\d)\d{17}[\dxX]',norm(c)) for r in rows for c in r),'疑似个人联系方式或身份标识')
    require(len(rows)<=20000 and max(len(norm(c)) for r in rows for c in r)<=70,'行数或单元格过长')
    total=None
    if len(h)>1 and norm(rows[-1][0]) in ['合计','总计','总数','全部','总量','Total','total']:
        total=rows.pop();end-=1
    require(rows and not any(norm(r[0]) in ('合计','小计','总计','总数') for r in rows),'含分项小计，请仅保留明细')
    ref=f'{name}!{col(a+1)}{top}:{col(b)}{end}'
    return h,rows,total,ref

def column(h,values):
    has=[norm(x).endswith('%') for x in values]
    require(len(set(has))==1,h+' 混用百分数与普通值')
    u=unit(h)
    if has[0]:require(u in ('','%'),h+' 的表头与百分比格式不一致');u='%'
    vals=list(map(num,values))
    return vals,u

def analyze(name,raw,force=0):
    h,rows,total,ref=parse(name,raw)
    n=len(rows); l=[label(r[0]) for r in rows]; info=[]
    if total:info.append('末行合计仅用于核对，未重复计入')
    def make(options,reason,title,claim,note,v,labels=None,u='',heads=None,mat=None,**extra):
        options=list(dict.fromkeys(options))
        require(not force or force in options,'所选图与字段条件不匹配，可选 '+','.join(map(str,options)))
        kind=force or options[0]
        return dict(k=kind,chart=NAMES[kind],options=options,reason=reason,title=title,claim=claim,note=note,
                    l=labels if labels is not None else l,v=v,h=heads or [],m=mat or [],u=u,ref=ref,**extra)
    def unique():require(len(set(l))==n,'重复标签，请先确定汇总口径')
    def one(q):return [q],info
    def small(limit=9):require(n<=limit,'类别太多，请先分组，或明确需展示的前几项')
    require(max(map(len,h))<=45,'表头过长，请缩短字段名称')
    if len(h)==1 and n==1:
        v,u=column(h[0],[rows[0][0]])
        return one(make([1],'单项观测',base(h[0]),display(v[0])+u,name,v,[name],u))
    if len(h)==1 or h[0] in ('分组','样本组','组别') and len(h)==2:
        v,u=column(h[-1],[r[-1] for r in rows]);require(n>=4,'至少需要 4 个观测值')
        groups=list(dict.fromkeys(l)) if len(h)>1 else ['全体']
        require(len(groups)<=5,'分布组数超过 5')
        m=[[x for i,x in enumerate(v) if len(h)==1 or l[i]==g] for g in groups]
        require(min(map(len,m))>=4,'每组至少 4 个观测值')
        op=([22,21] if len(groups)>1 and min(map(len,m))>=8 else [21] if len(groups)>1 else [19] if n>28 else [20,19])+([20] if n<=70 else [])+[21]
        return one(make(op,'原始观测值可展示分布',base(h[-1])+'分布',f'中位数 {display(stats.median(v))}{u}',f'{n} 个观测值',v,groups,u,mat=m))
    require(max(map(len,l))<=26,'标签过长，请改用简短分类名')
    if h[0] in ('来源','起点','出发地','源','一级','大类','父级','from','source') and len(h)==3 and h[1] in ('去向','终点','目的地','目标','二级','子类','子级','to','target'):
        b=[label(r[1]) for r in rows];left=list(dict.fromkeys(l));right=list(dict.fromkeys(b))
        require(1<len(left)<=6 and 1<len(right)<=6,'两侧分别需要 2 到 6 类')
        require(len(set(zip(l,b)))==n,'交叉项重复，请先汇总到每对一行')
        v,u=column(h[2],[r[2] for r in rows]);require(min(v)>=0 and sum(v)>0 and u!='%','交叉表要用非负数量')
        mat=[[0.]*len(right) for _ in left]
        for i,w in enumerate(v):mat[left.index(l[i])][right.index(b[i])]=w
        tree=h[0] in ('一级','大类','父级')
        if not tree:require(n==len(left)*len(right),'流向表必须给全交叉项，确认为零也要填 0')
        require(min(map(sum,mat))>0 and min(map(sum,zip(*mat)))>0,'存在空组')
        if total:require(math.isclose(num(total[-1]),sum(v)),'总数核对未通过')
        peak=v.index(max(v));opts=([29,28] if '包含' in name else [28,29]) if tree else ([32,31,9] if set(left)==set(right) else [31,32,9])
        return one(make(opts,'有明确父子层次' if tree else '来源与去向有逐项交叉计数',name,left[left.index(l[peak])]+' → '+b[peak],
                       f'最大一项 {display(max(v))}{u}　合计 {display(sum(v))}{u}',list(map(sum,mat)),left,u,right,mat))
    unique()
    if len(h)==3 and base(h[1]) in ('开始','开始日期','起始','起点') and base(h[2]) in ('结束','结束日期','终止','终点'):
        small(8); keys=[[datekey(label(z)) for z in r[1:]] for r in rows]
        require(len(set(x[0] for pair in keys for x in pair))==1,'起止时间粒度需一致')
        m=[[x[1] for x in pair] for pair in keys];require(all(i<j for i,j in m),'结束时间需晚于开始')
        return one(make([35],'每行都有起止时间',name,f'{n} 项任务','按起止时间排布',[e-s for s,e in m],heads=h[1:],mat=m,ends=[label(rows[min(range(n),key=lambda i:m[i][0])][1]),label(rows[max(range(n),key=lambda i:m[i][1])][2])]))
    require(len(h)>=2,'缺数值字段')
    cols=[column(c,[r[j] for r in rows]) for j,c in enumerate(h) if j]
    v,u=cols[0];heads=list(map(base,h[1:]));units=[t[1] for t in cols];metric=heads[0];m=[list(row) for row in zip(*(q[0] for q in cols))]
    if total:
        for j,(vs,uu) in enumerate(cols):
            require(math.isclose(num(total[j+1]),sum(vs),abs_tol=.00001),'合计行与明细不一致')
    timed=re.fullmatch(r'日期|月份|月度|月|月末|年度|年份|年末|年初|年|周次|周|季度|时间|时间点|统计期|期间|期次|时段|时刻|date|month|year|week|time|quarter|period',base(h[0]),re.I) or isinstance(rows[0][0],dt.date)
    if not timed and n>=2 and all(re.fullmatch(r'(?:19|20)\d{2}(?:年|[-/.年]\d\d?(?:月|[-/.月]\d\d?日?)?)',z) for z in l):timed=True
    if timed:
        keys=list(map(datekey,l));order=sorted(range(n),key=lambda i:keys[i][1])
        require(len({k[0] for k in keys})==1 and len(set(keys))==n,'时间粒度不一或日期重复')
        if order!=list(range(n)):info.append('已按时间升序排列')
        l=[l[i] for i in order];m=[m[i] for i in order];keys=[keys[i][1] for i in order]
        require(n<=180,'时间点多于 180，请按周或月汇总')
        even=len(set(y-x for x,y in zip(keys,keys[1:])))<=1
        if len(heads)==2 and heads==['X','Y'] and n>=3:
            return one(make([23],'两条数值坐标都有时间戳',name,l[0]+' 至 '+l[-1],f'横轴 X（{units[0]}）　纵轴 Y（{units[1]}）',[r[1] for r in m],u=units[1],heads=heads,mat=m))
        if len(heads)>1 and len(set(units))==1 and re.search('竞速|排名|流图|构成|份额|同单位|分项|分组|名次',name):
            require(2<=n<=24 and len(heads)<=6 and min(map(min,m))>=0,'同口径多序列需 2—24 期，2—6 列非负数')
            op=([36] if re.search('流图|构成|份额|分项',name) and sum(map(sum,m))>0 else [])+([10] if '排名' in name and all(len(set(r))==len(r) for r in m) else [])+[13]+([10] if all(len(set(r))==len(r) for r in m) else [])+[9]
            k=m[-1].index(max(m[-1]))
            return one(make(op,'分组序列使用相同单位',name,l[-1]+'最高 '+display(m[-1][k])+u,('、'.join([heads[i] for i,y in enumerate(m[-1]) if y==m[-1][k]]))+'　共 '+str(n)+' 期',m[-1],u=u,heads=heads,mat=m,times=keys))
        shots=[]
        for j,(title,un) in enumerate(zip(heads,units)):
            seq=[r[j] for r in m];start=seq[0];last=seq[-1];ratio=(last/start-1)*100 if start>0 and last>=0 and un!='%' and n>1 else None
            diff=last-start
            change=('+' if diff>0 else '')+display(ratio if ratio!=None else diff)+('%' if ratio!=None else ' 个百分点' if un=='%' else un)
            note=f'{l[0]} {display(start)}{un}　→　{l[-1]} {display(last)}{un}'
            opt=[1] if n==1 else (([12] if '累计' in title and min(seq)>=0 and seq==sorted(seq) else [])+([34] if re.search('档位|费率|生效|阶梯|价格',title+name) else [])+([2] if n<=4 and even and min(seq)>=0 else [])+[11,34,1]+([2] if n<=9 and even and min(seq)>=0 else []))
            if n==1:note=l[0]+' 记录值'
            shots.append(make(opt,'时间已排序，按实际间隔绘制。首尾可比' if n>1 else '单期指标',title,change if n>1 else display(last)+un,note,seq,u=un,times=keys,ratio=ratio,field=h[j+1]))
        return shots,info
    if len(h)>2:
        small(9)
        if re.search('矩阵|热力|交叉',name) or any(t in ('上限','下限','实绩','实际','目标','正向','负向','支持','反对','男','女','上期','本期','期初','期末') for t in heads):
            require(len(set(units))==1,'同一图中度量单位须一致')
        if len(h)==4 and len(set(units))==1 and heads[1:] in (['下限','上限'],['最小值','最大值']):
            require(all(lo<=x<=hi for x,lo,hi in m),'中心值须在下限和上限之间')
            return one(make([24],'原表给出中心、下限和上限',name,metric+'及上下限','区间口径沿用原表',v,u=u,heads=heads,mat=m))
        if len(h)==3 and len(set(units))==1:
            if '目标' in heads[1] and min(map(min,m))>=0:
                count=sum(x>=y for x,y in m)
                return one(make([14],'实绩逐项对照目标',name,f'{count} / {n} 项达标','短线标示目标值',v,u=u,heads=heads,mat=m))
            if h[0] in ('年龄','年龄组','岁数') and min(map(min,m))>=0:
                return one(make([18],'相同年龄段的双侧数据',name,'按年龄组对照',heads[0]+' 与 '+heads[1],v,u=u,heads=heads,mat=m))
            if heads in (['反对','支持'],['负向','正向'],['减少','增加']) and min(map(min,m))>=0:
                return one(make([26],'左右表示相反方向',name,heads[0]+' 与 '+heads[1],'两侧共用零点',v,u=u,heads=heads,mat=m))
            if heads in (['前','后'],['之前','之后'],['上期','本期'],['去年','今年'],['期初','期末']) or all(re.fullmatch(r'\d{4}年?',s) for s in heads):
                return one(make([16],'同一项对应前后两次观测',name,f'{sum(b>a for a,b in m)} 项上升',heads[0]+' 与 '+heads[1],v,u=u,heads=heads,mat=m))
        if not re.search('矩阵|热力|交叉',name):
            # A wide but otherwise ordinary table becomes independent metrics.
            require(not any(re.search('目标|下限|上限|置信|比例分母',t) for t in heads),'字段关系不完整，需明确观测值、目标或区间')
            out=[]
            for j,c in enumerate(h[1:],1):
                data=[[h[0],c]]+[[row[0],row[j]] for row in rows]
                if total:data.append([total[0],total[j]])
                results,extra=analyze(name,data,force)
                for result in results:result.update(ref=ref,field=c)
                out+=results
                info+=extra
            return out,list(dict.fromkeys(info))
        require(len(heads)<=8 and min(map(min,m))>=0 and ('矩阵' in name or '热力' in name or '交叉' in name),'请指明两列关系，或确认同口径并将工作表命名为“热力矩阵”')
        return one(make([9],'交叉矩阵内的非负同单位值',name,'最高 '+display(max(map(max,m)))+u,'颜色越深，数值越高',v,u=u,heads=heads,mat=m))
    if '占比' in metric or '份额' in metric or '构成比' in metric or metric.lower()=='share':
        require(min(v)>=0 and max(v)<=100,'比例需在 0 和 100 之间')
    if n==1:return one(make([1],'单项观测',metric,display(v[0])+u,l[0],v,u=u))
    if re.search('阶段|环节|步骤',h[0]) and ('转化' in name or '漏斗' in name):
        small(6);require(all(a>=b>=0 for a,b in zip(v,v[1:])) and v[0]>0,'漏斗须为同批且逐步不增')
        return one(make([33],'同批次逐级转化',name,display(v[-1]/v[0]*100)+'%',l[0]+' 到 '+l[-1],v,u=u))
    if re.search('变动|增减|变更|贡献额',metric) or '瀑布' in name:
        small(8);return one(make([15,17],'有方向的增减项',name,'净变化 '+display(sum(v))+u,'逐项累计增减量',v,u=u))
    if min(v)<0 or '偏差' in metric:
        small();return one(make([17],'以零为基准分开正负',metric,'正值 '+str(sum(x>0 for x in v))+' 项','负值 '+str(sum(x<0 for x in v))+' 项',v,u=u))
    if '占比' in metric or '份额' in metric or '构成比' in metric or metric.lower()=='share':
        if u=='' and math.isclose(sum(v),1,abs_tol=.000001):v=[x*100 for x in v]
        require(u in ('%','') and math.isclose(sum(v),100,abs_tol=.00001),'占比未合计到 100%，无法安全分配面积')
        u='%';small(8)
        op=([3] if n==2 else [5] if n==3 else [4] if n==4 else [8])+[3,4,5,8,7,2]
        if all(abs(x-round(x))<.000001 for x in v):
            op.append(6)
            if re.search('每百|百分格|百人|每100',name):op.insert(0,6)
        reason='占比列合计为 100%，需确认分组互斥'
    elif re.search('雷达|百分制',name+metric) and 3<=n<=8 and max(v)<=100:
        op=[30,2];reason='各维度共用 0 至 100 标尺'
    elif h[0] in ('方向','方位','时辰') and 3<=n<=12:
        op=[27,2];reason='有周期顺序的非负观测'
    elif (total or re.search('频次|故障次数|件数|缺陷数|互斥分类',metric)) and sum(v)>0 and u!='%':
        small(9)
        op=([25] if n>5 or '次数' in metric else [8])+[25,8,2,7];reason='明细可相加，显示各项贡献'
    else:
        if n>9:
            idx=sorted(range(n),key=lambda i:-v[i])[:8]
            info.append(f'只展示原表 {n} 项中最高的 8 项，按原顺序处理并列')
            l=[l[i] for i in idx];v=[v[i] for i in idx];metric+='（前8项）'
        op=([7] if 5<=n<=6 and min(v)>0 and max(v)>min(v)*3 else [])+[2,7];reason='独立类别按非负数值比较'
    peak=v.index(max(v))
    if max(v)==0:op=[2]
    if min(v)==0:op=[x for x in op if x not in (4,5,7,8)]
    if not op:op=[2]
    desc='最高' if v.count(max(v))==1 else '并列最高之一'
    return one(make(op,reason,metric,l[peak]+' '+display(v[peak])+u,f'{len(v)} 类中{desc}的是{l[peak]}',v,u=u))

def book_plan(file,sheet=None,force=0):
    shots=[]; msgs=[]; preview=[];bad=[]
    for name,rows,warning in read_book(file):
        if sheet and name!=sheet:continue
        try:
            if warning and warning.startswith('!'):raise ValueError(warning[1:])
            scenes,advice=analyze(name,rows,force)
            shots+=scenes
            msgs += [name+'  '+x for x in ([warning] if warning else [])+advice]
            preview.append(dict(name=name,rows=[list(map(label,r)) for r in rows[:10]],count=len(rows)-1))
        except (ValueError,OverflowError) as e:bad.append(f'{name}  {e}')
    require(not bad,'以下表未通过，未成片。可用 --sheet 只选合格工作表。\n'+'\n'.join(bad))
    require(shots,'没有可用的可见工作表')
    return shots,msgs,preview
