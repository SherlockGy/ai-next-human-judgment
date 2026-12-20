# AI 的下一步 · 智能边界与人的判断

[![打开《AI 的下一步》4K 影片发布页](assets/cover.jpg)](https://github.com/SherlockGy/ai-next-human-judgment/releases/tag/v1.0.0)

**09:48.5　·　3840 × 2160　·　24 fps　·　中文旁白与字幕　·　48 kHz 立体声**

[下载 4K 正片](https://github.com/SherlockGy/ai-next-human-judgment/releases/tag/v1.0.0)　 ·　 [读台本](assets/script.md)　 ·　 [查看逻辑地图](assets/map.png)　 ·　 [下载字幕](assets/captions.srt)

> 帮我做一段《环太平洋》里危险流浪者出击的短片。从机库走入暴风中的大海。雨打在装甲上有质感，最后在海里抱拳，体现力量感。

抱拳排在最后。为什么要最先试？

如果肩甲限制了关节的行程，等到整台机甲搭好才发现，两条胳膊就得拆下来重做。提示词里没有写这层关系。能从一句“体现力量感”想到尺度、机位和动作，再决定先验证什么，体现了模型**单步决策的质量**。

试灯时，工具交回两张渲染成功的画面。一张能看清雨水，却让肩甲抢走了面镜的光。模型能看出这个差别，收窄光束，拿下一张图再和要求对照。任务越长，越需要这样的**自主验收能力**。

到了机库，摄影机可以退到远处拍全身，也可以落到楼梯旁，仰望机甲从头顶经过。两种拍法都说得通。这一次，换你掌镜。

## 观看影片

| 下载 | 用途 |
| --- | --- |
| [第一卷 · .001](https://github.com/SherlockGy/ai-next-human-judgment/releases/download/v1.0.0/AI-Next-Human-Judgment-4K.mp4.001) | 原片的前半部分，共 1,337,120,559 字节 |
| [第二卷 · .002](https://github.com/SherlockGy/ai-next-human-judgment/releases/download/v1.0.0/AI-Next-Human-Judgment-4K.mp4.002) | 原片的后半部分，共 1,337,120,559 字节 |
| [离线合并页 · Join-4K.html](https://github.com/SherlockGy/ai-next-human-judgment/releases/download/v1.0.0/Join-4K.html) | 在浏览器里合并、校验并保存 MP4 |

下载全部三个文件，保留两个分卷的扩展名。用桌面版 Chrome 或 Edge 打开 **Join-4K.html**，把两卷一起拖进去，顺序不限。页面先检查每一卷，再核对完整影片，校验通过后保存 MP4。合并过程在浏览器内完成，无需联网或安装软件。

合并后共 **2,674,241,118 字节**。各卷校验值见[发布清单](assets/release.json)，完整影片的 SHA-256 如下。

```text
03a13fcbc2544b87a9b734b02f3566d28bfe6591868dd5a20e897b7bdbc27ea1
```

## 进入放映厅

安装 Node.js 22.13 或更高版本、npm 和桌面版 Chrome。在终端运行以下命令，打开终端显示的地址。

```sh
git clone https://github.com/SherlockGy/ai-next-human-judgment.git
cd ai-next-human-judgment
npm ci
npm run watch
```

`npm run watch` 会下载、校验并合并两卷，再启动放映厅。下载中断后可重跑，完整的数据块会保留。已有影片时会核验并复用。

- **已经合并好 MP4**　运行 `npm run serve`，在影片页点「打开本地视频」并选择文件。也可以把同名影片放进 `outputs`，再启动放映厅。
- **已经下载两卷**　把两卷放进 `outputs`，依次运行 `npm run restore` 和 `npm run serve`。分卷在其他目录时，可用 `npm run restore -- 分卷所在目录`。
- **只想操作摄影机**　运行 `npm run serve`，直接进入摄影棚或逻辑地图。两项交互均可独立使用。

| 入口 | 可以尝试的操作 |
| --- | --- |
| 影片 | 按 13 个章节跳转，调节播放速度，单看 56 秒的《出击》 |
| 逻辑地图 | 拖动、缩放、沿线漫游，查阅概念后回到影片对应镜头 |
| 摄影棚 | 选「楼梯」机位，开关楼梯，对比尺度感。切换金属、白模、线框，调整背光和装甲拆分 |

摄影棚中拖动鼠标环绕，右键拖动平移，滚轮变焦，双击选焦点。按 **H** 隐藏控件。

## 从一个镜头读源码

| 影片时间 | 镜头与问题 | 实现 |
| --- | --- | --- |
| 00:14 | 一句话里，有哪些条件没有写出来？ | [分镜与运镜](src/特写/运镜.js) · [桌面尺度实验](src/特写/桌面.js) |
| 01:48 | 机甲尺寸没变，一段楼梯为什么管用？ | [视点轨道](src/编导/尺度.js) · [机库和着色器](src/编导/舞台/摄影棚.js) |
| 02:42 | 同一句画面描述，能看出哪块钢板湿了吗？ | [装甲表面](src/雨痕/rain.js) · [水冠](src/拍摄/水冠.py) |
| 03:31.5 | Harness 怎么让模型在下一轮看见结果？ | [回看片场](src/编导/回看.js) · [双监视器](src/特写/试灯台.js) |
| 04:18 | 两只手一起运动，怎样测出相对滑动？ | [验收程序](tools/contact.mjs) · [关节采样](tools/elbow.mjs) |
| 04:56 | 同一段动画，摄影师和检查程序各自读到了什么？ | [概念与镜头的对应关系](site/map.js) |
| 05:44 | 机库、暴风雨和海中抱拳 | [独立短片《出击》](https://github.com/SherlockGy/gipsy-danger-metal) · [引用入口](tools/reference.mjs) |
| 06:40 | 哪些选择还得我自己拿主意？ | [倒片与转场](src/特写/倒片.js) · [摄影棚](site/studio.js) |

可以先跑 `npm run build` 看抱拳检查的结果。程序把右掌作为参照系，每秒检查 96 个采样点。演示动作在第 750 帧超出 3 厘米容差。对照动作在同一套检查下保持接触。画面上的曲线和代码摘录都来自这段计算。

## 重新渲染

已在 macOS、Node.js 26.13、Blender 5.3.1 和桌面版 Chrome 上验证。光追镜头使用 Blender Cycles。其余镜头使用 WebGL 2、Three.js 和 Canvas，编码需要 Chrome 的 WebCodecs 支持 H.264 和 AAC。片中文字使用苹方及 Helvetica Neue 等系统字体。请确保终端能运行 `blender`，或设置下表中的 `BLENDER`。

先在仓库根目录安装依赖并验证环境。

```sh
npm ci
npm run check
npm test
npm run smoke
```

- `npm run check` 核对媒体资产、章节、时间线和全部 258 条字幕。已下载的片源与合并后的影片也会参与核验。
- `npm test` 验证镜头采样、音轨、分卷合并、下载续传和播放器的区间读取。
- `npm run smoke` 试拍九场并检查编码器，可在不下载片源、不启动 Blender 的情况下运行。

```sh
npm run film
```

这条命令会校验外部引用，生成 382 帧光追画面，拍摄九场，混音并封装为 `outputs/render-4K.mp4`。各场可分别重拍，已完成的场次会保留。想先低成本检查整条时间线，可运行 `npm run film -- --preview`，输出为 960 × 540。光追耗时取决于硬件。字体、显卡、采样和编码器会影响重新渲染的结果。需要与发行文件逐字节相同的影片时，请合并上方两卷。

<details>
<summary>分步拍摄与配置</summary>

| 命令 | 用途 |
| --- | --- |
| `npm run reference` | 获取并校验引用短片 |
| `npm run plates` | 用 Blender 生成面罩、海浪、雨幕与水冠 |
| `npm run build` | 编译摄影台、时间线、章节与检查程序 |
| `npm run render` | 录制各场画面。改动镜头后可用 `npm run render -- --scene=2,7 --force` 重拍指定场次 |
| `npm run mix` | 按采样还原 48 kHz、16 位立体声混音 |
| `npm run compose` | 混音、校准 AAC 延迟、封装并检查音视频时长 |
| `npm run joiner` | 从[页面源码](tools/join)和发布清单构建离线合并页 |

以下环境变量均为可选项。

| 变量 | 含义 |
| --- | --- |
| `FILM_WORK` | 指定渲染工作目录。默认按分辨率分开，手动设置时也请为两种分辨率选择不同目录 |
| `BLENDER` | Blender 可执行文件，默认使用命令 `blender` |
| `CHROME_BIN` | Chrome 可执行文件，默认使用系统安装的 Chrome |
| `PORT` | 放映厅的本机端口，默认自动选择 |

</details>

## 素材与引用

- [时间线](assets/timeline.json)按场记录镜头和字幕入点，[章节表](assets/chapters.json)用于放映厅跳转。[几何资产](assets/geometry)包含机库网格、机甲骨架和动作采样。
- [音轨](assets/audio)按场次对齐。八场讲解各含旁白、配乐和现场声。现场声轨保留了母带处理产生的差值。《出击》及前后转场保留为一条混合声轨。按[混音表](assets/audio/mix.json)相加可以逐采样还原整片混音。
- 中文配音使用 MiniMax「温柔学姐」。讲解配乐为 DJ阿越《Enog》。
- **05:44–06:40** 引用独立项目 [SherlockGy/gipsy-danger-metal](https://github.com/SherlockGy/gipsy-danger-metal) 的 [Gipsy-Danger-4K.mp4](https://github.com/SherlockGy/gipsy-danger-metal/releases/download/v1.0.0/Gipsy-Danger-4K.mp4)。该项目提供原片及 C++、Metal 制作代码。本工程按固定发行地址和 SHA-256 读取原片，放映与倒带共用这一份引用。
