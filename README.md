# 秀数 Data Show

**把一张 Excel 讲成一个看得懂的变化。** 给能读取文件、运行命令的 AI 智能体装上秀数，它会核对数据口径，从 36 种 Remotion 动效中挑选图表，组合配色和转场。你可以拿到本地动态预览、公众号底稿、PPT 大纲或横竖屏视频。

[**下载技能包 v0.4.1**](https://github.com/heqi50875087-source/data-show/releases/download/v0.4.1/data-show-skill-0.4.1.zip)　·　[零基础安装](references/quickstart.md)　·　[36 条动效指令](references/commands.md)　·　[六行业模拟表](examples/六行业年终盘点_模拟数据.xlsx)

## 第一次用，先试这一句

> 用秀数读自带的六行业年终盘点模拟表，只看「IT·首屏加载」。做一段给非技术同事看的动态预览。先讲首尾变化，再指出哪一个月出现反弹。标清单位和出处，先别导出视频。

打开本地预览，折线会告诉你，7 月的 **1,280 毫秒** 到了 12 月只要 **720 毫秒**，缩短 **43.75%**。再看前后两点，9 月却比 8 月多了 70 毫秒。这个细节，值得带到复盘会上问一问。

## 安装到项目

1. 下载上面的技能包，解压得到 `data-show`。确认它直接包含 `SKILL.md`、`scripts` 和 `examples`。
2. 把整个文件夹放到项目的 `.agents/skills/`。最终路径是 `.agents/skills/data-show/SKILL.md`。Qwen Code、Kimi Code CLI 和 Antigravity 的其他可选路径见[安装指南](references/quickstart.md)。
3. 在项目里新开会话，先请智能体检查 Python、openpyxl、Node.js 和 Remotion，再试上面的指令。首次安装依赖需联网，已有完整环境可本地运行。用自己的表之前，先检查客户端的数据权限并脱敏。

## 同一张表，换个场合

| 想给谁看 | 告诉智能体 | 能拿到什么 |
| --- | --- | --- |
| 公众号读者 | 一屏讲一个变化，先给问题，再让图形揭晓 | 分段稿、动效位置、手机滑读预演 |
| 会议室里的同事 | 每页标题说一句结论，留下能复算的数字 | 可编辑大纲、绘图数据、逐页讲者备注 |
| 短视频观众 | 从一个问题开始，先呈现差异，最后点明结论 | 独立预览，可选本地 Remotion 导出 MP4 |
| 课堂和培训 | 先让观众猜，再揭晓最值得看的变化 | 六组模拟数据、两张各 18 项的选图表 |

微信动效需在编辑器另插可播放的素材。交付原生 PPTX 需要宿主演示工具。视频默认无声，配音和音乐另行准备。所有样例均为模拟数据。请复核单位、分母和解释，不从相关性推断原因。

## 在技能目录运行

准备好[本地环境](references/quickstart.md)后可直接用下面的命令。每次使用一个新输出目录。

```sh
python3 -B scripts/test.py
python3 -B scripts/show.py "examples/六行业年终盘点_模拟数据.xlsx" --mode industries --out out/tour
python3 -B scripts/show.py --mode gallery --out out/guide
python3 -B scripts/show.py "examples/六行业年终盘点_模拟数据.xlsx" --sheet "IT·首屏加载" --channel all --out out/demo
```

打开输出目录中的 `秀数预览.html`。想复核为什么选这张图，查看 `选片单.md`。只做分析时使用 `--plan-only`。需要 MP4 时，先按[运行手册](references/run.md)配置本地浏览器，再使用 `--render`。

[多端应用指令](references/channels.md)　·　[六行业练习与答案](references/lesson.md)　·　[图表字段与口径](references/charts.md)　·　[智能体工作流程](SKILL.md)

欢迎在 [Issues](https://github.com/heqi50875087-source/data-show/issues) 留下想讲清的问题和脱敏表头。请勿上传真实业务明细或个人信息。

源码与模拟样例采用 [MIT](LICENSE)。第三方依赖、字体及服务按各自许可使用，使用前查阅 [Remotion 许可](https://www.remotion.dev/license)。
