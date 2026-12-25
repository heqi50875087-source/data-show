# 运行手册

## 在对话中用

把 `data-show` 目录作为 Skill 交给支持 SKILL.md 的本地助手。主入口在上一层。首次准备环境后，用户上传表格，说“用秀数做一条竖屏数据短片”即可。未安装全局技能时，让助手读取本目录的 SKILL.md 也可以执行。

## 环境

在装有中文字体的本机测试。读表和选片需 Python 3.9+ 与 openpyxl 3.1.5。UTF-8 CSV 无需 openpyxl。预览需要 Node.js、React、Remotion Player 与 esbuild。导出需 Remotion Bundler、Renderer、平台适配的渲染依赖及已有的 chrome-headless-shell。具体版本锁在 `package.json`，本轮使用 Node 24 与 Remotion 4.0.499。请按授权准备依赖。压缩包不带运行时、字体或二进制程序。

- 若已有依赖，设环境变量 `DATA_SHOW_MODULES` 为含 remotion 的 node_modules 绝对路径。未设置时只在技能本地 node_modules 等常规位置解析。
- `DATA_SHOW_CHROMIUM` 指向本机 chrome-headless-shell 可执行文件。缺失时仍能生成离线预览。合成器阻止自动下载浏览器。
- 在具备安装授权且确需新建环境时，依照 `package.json` 和 `requirements.txt` 准备依赖。使用者另行核实第三方依赖的适用许可。脚本不会自动安装。
- 默认字体优先 Helvetica Neue 和苹方，可回退至微软雅黑、Noto Sans CJK SC 等。中文字体缺失或不同系统字宽可能造成排版变化。

## 在技能目录中复跑

```sh
python3 -B scripts/test.py
python3 -B scripts/show.py "examples/暑期阅读节_模拟数据.xlsx" --out "out/story"
python3 -B scripts/show.py --mode gallery --out "out/gallery"
python3 -B scripts/show.py "examples/暑期阅读节_模拟数据.xlsx" --format vertical --mode intro --out "out/intro"
```

从自己的表生成一条纵向数据片，先看计划，再看合成。下面的 `--focus` 是可选项，字段名称取决于实际表头。

```sh
python3 -B scripts/show.py "我的表.xlsx" --out "out/test" --format vertical --focus "借阅量,借书人数" --plan-only
python3 -B scripts/show.py "我的表.xlsx" --out "out/test" --format vertical --focus "借阅量,借书人数" --check
```

同一命令去掉 `--check` 即可生成预览。确认本次视频生成授权后把 `--check` 换成 `--render` 即可同时得到预览和 `秀数.mp4`。程序禁止覆盖已有成片，选片参数变化时使用新的空目录。输出前复核原文件名、工作表名、范围、标签和隐私，预览和选片单含数据。

| 参数 | 用途 |
|---|---|
| `--sheet` | 限定一张工作表，按原名精确匹配 |
| `--focus` | 按逗号给出所需指标或工作表及其先后顺序。解析后选择，不能绕过输入校验 |
| `--format wide / vertical` | 1920×1080 或 1080×1920，60 fps |
| `--look auto / sage / paper / electric` | 按数据换色，或使用薄荷、瓷白、电光蓝 |
| `--max-scenes` | 默认取前 9 镜头，多余项记录在复核区，上限 36 |
| `--seconds` | 普通模式均分总秒数，每镜 3 至 12 秒 |
| `--demo` | 在样片中明确标注模拟数据。文件名含“模拟”时自动标注 |
| `--chart 1…36` | 只在字段符合图形条件时使用，建议配合 `--sheet` 和单指标表 |
| `--plan-only` | 只写分析和选片单 |
| `--check` | 生成预览并读取实际 Remotion 合成参数，无视频编码 |
| `--render` | 单条本地 MP4。按当前环境确认授权后执行 |

## 复核

- 模拟表应选 11、02、04、31。第 1 周借出 12,000 册，4,000 位借书人。第 8 周借出 18,000 册，4,500 位借书人。人均从 3 册增至 4 册。书类相加为 100%，流向表合计 18,000 册，科普书 7,560 册。
- `python3 -B scripts/test.py` 覆盖表格解析、36 个工作样例、异常拒绝与展现条件。检查播放器中的每个章节，再看手机尺寸下的数值、单位及来源。预览与视频使用同一 React 场景。
- `ffprobe -v error -show_streams -show_format "输出目录/秀数.mp4"` 核对 H.264、帧数和画幅。用 `ffmpeg -v error -xerror -i "输出目录/秀数.mp4" -f null -` 解码全片。单独检查语义、数据精度和转场。
- 私人工作簿不进入公开包。需要发布时单独做脱敏、授权与许可核查。源码的 MIT 许可不替代 Remotion 等依赖、中文字体以及数据本身的许可。


## 多端和展映

- `--version` 输出当前版本。`--mode industries` 使用自带的六行业工作簿生成 57 秒导览，包括末尾两张各 18 项的指令表，可配合竖屏使用。
- 常规 `story` 模式下用 `--channel wechat` 另存分段稿与本地滑读预览，`--channel ppt` 另存大纲、逐页备注与绘图数据，`--channel all` 一次生成全部底稿。`--plan-only` 只写规划。每次改选片单请另建目录。
- `--direct` 的文案长度、主题明暗、视图和数据要求详见[应用指令](channels.md)。对外展示时别忘记标注模拟数据，并给真机、投影和导出分别留出验证时间。
