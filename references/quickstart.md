# 第一次用秀数

先用模拟表。整个过程只需要认得一个文件夹和一个输出文件。下面的命令也可以请智能体在你的授权范围内执行。

## 第一步，把技能交给能动手的助手

选择能打开项目文件夹、读取表格、运行本地命令的智能体。普通网页聊天里，模型可以依据说明给出建议；若没有本地文件与执行工具，它无法替你生成电脑上的文件。模型服务是否接收数据，取决于所用客户端与服务设置，请先用模拟表。

1. 解压技能包，找到直接含 `SKILL.md`、`scripts`、`examples` 的 `data-show` 文件夹。只复制整个文件夹这一次。
2. 新建“我的数据演示”项目。以下选一个入口即可。可让助手代放，告诉它“只把我解压好的 data-show 完整文件夹放入当前项目的 .agents/skills 下，已有同名目录先报告，不要覆盖”。小数点开头的目录可能隐藏，直接用文件管理器的前往路径即可。
3. 在这个项目新开会话，发下方检查指令。最终文件应为 `我的数据演示/.agents/skills/data-show/SKILL.md`。重复嵌套两层 data-show 会导致找不到。

| 智能体 | 项目内的位置 | 官方说明 |
|---|---|---|
| Qwen Code | `.agents/skills/data-show/` 或 `.qwen/skills/data-show/` | [通义千问 Qwen Code](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/) |
| Kimi Code CLI | `.agents/skills/data-show/` 或 `.kimi/skills/data-show/` | [Kimi Code CLI](https://moonshotai.github.io/kimi-cli/zh/customization/skills.html) |
| Antigravity | `.agents/skills/data-show/` | [Antigravity Skills](https://antigravity.google/docs/skills/) |

这些路径按产品文档整理。不同版本的工具、权限和账号可能有差异。这里只介绍已有智能体上的技能安装，不要求购买新的模型服务。

> 请找到本项目中的 data-show，告诉我 SKILL.md 所在位置、版本和 examples 中的两个文件名。先检查本机 Python、openpyxl、Node 和 Remotion 能否使用。缺少的列出来，先别安装，别上传我的表。

## 第二步，检查环境

读表和生成预览有各自的依赖，复制指令文件不会自动装好。请助手优先复用已有环境。新环境需要你允许下载依赖。已有 Python 3.9+ 和 Node.js（本项目测试使用 24）时，在技能目录执行以下命令。Windows 可将 python3 换为 py，将激活行换为 `.venv\Scripts\Activate.ps1`，激活后用 python。没有本地解释器时，先按平台说明准备 [Python](https://www.python.org/downloads/) 和 [Node.js](https://nodejs.org/en/download)。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
npm install
python -B scripts/test.py
```

测试应包括 36 个示例和异常输入拦截。若执行权限受限，请让助手报告哪一步被阻止。播放静态单文件预览只需浏览器。导出 MP4 另需匹配的本地 chrome-headless-shell，将它的可执行文件路径设为 `DATA_SHOW_CHROMIUM`。未准备好时先交预览，详见[运行手册](run.md)。

## 第三步，试一次再换自己的表

> 用秀数读取自带六行业年终盘点模拟表，只用“IT·首屏加载”这一页。给第一次看这份表的人做横屏动态预览。指出哪一个月逆着总体趋势走，别猜原因。把可打开的文件给我，先不导出视频。

对照结果。打开 `秀数预览.html`，点“重播”。7 月 1,280 毫秒到 12 月 720 毫秒，缩短 43.75%。9 月比 8 月多了 70 毫秒。接着在 `选片单.md` 核对来源。如果只看到一句结论，让助手报告有没有真正运行脚本、写到了哪个文件夹。

换成自己的 Excel 时，首行只放字段名，一列只用一个单位，去掉合并表头、个人信息和不必要的明细。说清楚“给谁看、想让他记住什么、在哪里放”。想切换到其他版式，复制[三种渠道的指令](channels.md)。
