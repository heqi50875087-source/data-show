"""Local regression tests for the table-to-story engine, no rendering or network."""
from pathlib import Path
import math,json,datetime
from analyze import analyze,NAMES,read_book
from show import build,BASE
from catalog import sample,gallery
f=BASE/'examples'/'暑期阅读节_模拟数据.xlsx'
def pick(t,data,force=0):return analyze(t,data,force)[0][0]
def reject(t,data,force=0):
    try:pick(t,data,force)
    except ValueError:return True
    raise AssertionError('没有拦下异常表 '+t)
a=gallery()
assert len(a)==36 and len({s['k'] for s in a})==36 and [s['chart'] for s in a]==NAMES[1:]
for k,s in enumerate(a,1):
    name,rows=sample(k)
    raw=pick(name,rows)
    assert k in raw['options']
    assert raw['ref'].startswith(name+'!')
    assert k==s['k'] and json.dumps(s,allow_nan=False)
print('36 个示例均通过正常字段识别和强制图型约束')
p=build(f);a,b,c,d=p['shots']
assert [s['k'] for s in p['shots']]==[11,2,4,31]
assert [a['claim'],b['claim'],c['claim'],d['claim']]==['+50%','+12.5%','科普 42%','少儿馆 → 科普']
assert p['frames']==1212 and p['width']==1920 and p['height']==1080
assert d['bridge'] and c['seriesColors']==d['seriesColors']
assert all(math.isclose(sum(col),x*180) for col,x in zip(zip(*d['m']),c['v']))
assert sum(d['v'])==a['v'][-1]
assert build(f,focus='借书人数,借阅量')['shots'][0]['title']=='借书人数'
assert build(f,sheet='第8周书类',force=6)['shots'][0]['k']==6
assert build(f,look='sage',duration=24)['frames']==1440
i=build(f,'intro','vertical')
assert i['frames']==3120 and i['shots'][5]['per']==[3,4] and i['shots'][7]['start']==37*60
assert [z['k'] for z in i['shots'] if z['k']]==[11,2,4,31]
assert [z['v'] for z in i['shots'] if z['k']]==[z['v'] for z in p['shots']]
changed=list(read_book(f));r=changed[0][1]
r[-1][1]=9600
assert pick('测试',r)['claim']=='-20%'
r=[['月','日均（人）'],['3月',100],['1月',50],['2月',40]]
assert pick('重排',r)['claim']=='+100%'
r=[['年末','就业占比'],[2021,'52.85%'],[2025,'51.61%']]
assert pick('比例',r)['claim']=='-1.24 个百分点'
assert pick('百分格',[['类别','构成比'],['甲',.25],['乙',.75]])['k']==6
assert pick('零基数',[['年份','数量（件）'],[2024,0],[2025,10]])['claim']=='+10件'
assert pick('单值',[['人数（人）'],[50]])['k']==1
assert pick('正负',[['类别','金额（元）'],['A',-9],['B',8]])['k']==17
assert pick('时间',[['日期','总值'],[datetime.date(2024,1,1),3],[datetime.date(2024,1,2),5],[datetime.date(2024,2,1),7]])['k']==11
assert pick('文本',[['类别','数量'],['</script><x>',8],['B',1]])['l'][0]=='</script><x>'
assert [s['u'] for s in analyze('门店',[['区域','客流（人）','销售额（元）'],['南',22,640],['北',40,960]])[0]]==['人','元']
checks=[
 ('缺值',[['项目','件数'],['甲',None]]),
 ('无表头',[]),
 ('非数',[['项目','量'],['甲','NaN']]),
 ('重复',[['年份','量'],['2025年',10],['2025年',12]]),
 ('无分母',[['类别','占比'],['甲','42%'],['乙','18%']]),
 ('负份额',[['类别','占比'],['甲','-5%'],['乙','105%']]),
 ('非整点',[['类别','占比'],['甲','33.3%'],['乙','66.7%']],6),
 ('混用',[['类别','占比'],['甲','30%'],['乙',70]]),
 ('隐私',[['姓名','借阅量'],['测试',1]]),
 ('缺交叉',[['来源','去向','流量'],['A','甲',11],['B','乙',1]]),
 ('坏区间',[['地区','均值','下限','上限'],['甲',5,8,10]]),
 ('不匹配',[['分类','单价'],['甲',23],['乙',8]],31),
 ('无份额',[['分类','数量'],['甲',23],['乙',8]],4),
 ('漏斗转化',[['阶段','人次'],['进入',4],['完成',8]]),
 ('错误合计',[['分类','数量'],['甲',2],['乙',3],['合计',8]]),
 ('任务',[['任务','开始','结束'],['甲','3月','1月']]),
 ('目标',[['分馆','实际（册）','目标（人）'],['甲',5,2]])]
for z in checks:reject(*z)
print('模拟工作簿、衍生数字、颜色对应、横竖屏、改值、时间、单位、字段顺序通过')
print(len(checks),'组异常输入已拦截')
from guide import cues
from direct import direct
from show import themes,motions
import tempfile
from channels import export
six=BASE/'examples/六行业年终盘点_模拟数据.xlsx'
demo=build(six,'industries')
assert [s['k'] for s in demo['shots']]==[16,4,11,14,13,31,0,0]
assert [len(s['codes']) for s in demo['shots'][-2:]]==[18,18] and len(cues())==36
assert all(x['name']==NAMES[i] for i,x in enumerate(cues(),1))
with tempfile.TemporaryDirectory() as d:
    d=Path(d)
    export(build(six),d,'all')
    assert len(json.loads((d/'PPT绘图数据.json').read_text()))==6
    assert '43.75%' in (d/'公众号分段稿.md').read_text()
    views=['compare','bridge','gaps','target','actual','rate','net','share','total']
    f=d/'choices.json'
    f.write_text(json.dumps(dict(additive=True,scenes=[dict(view=x,tone=j%6,cut=j%6,title=x,claim='数据',note='测试') for j,x in enumerate(views)])))
    t=build(six,sheet='销售·区域回款',director=f)['shots']
    assert [s['k'] for s in t]==[14,15,17,2,2,1,1,4,1]
    assert t[1]['v']==[20,15,-20,20] and t[6]['v']==[35] and t[-1]['v']==[1705]
    assert abs(sum(t[-2]['v'])-100)<1e-7
    try:build(six,sheet='IT·首屏加载',director=f)
    except ValueError:pass
    else:raise AssertionError('不能对时间序列使用目标编排')
print('六行业、两张指令表、三渠道底稿和 9 种目标表取数通过')
from direct import copy_checks
short=dict(title='短'*8,claim='短'*16,note='短'*20)
long={k:v+'长' for k,v in short.items()}
for shape in ('wide','vertical'):
    assert copy_checks([short],shape)==[]
    assert len(copy_checks([long],shape))==3
    assert len(long['note'])==21
print('横竖屏编排长句提示与原文保留通过')
