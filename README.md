# 弦间 · 3D 吉他练习室

跟着立体指板和同步六线谱练习吉他。选一首曲子完整跟弹，或停在任意一个音，旋转视角看清左手按哪一品、右手用哪根手指拨弦。

**[在线打开 3D 吉他练习室](https://cyberelf.github.io/guitar-studio/)** · 无需登录或下载，打开后点击播放即可听到示范。

![《欢乐颂》双手演示。左手小指按住三弦四品，右手食指拨弦。](docs/fretboard.png)

## 离线练习

[下载单文件离线版](https://github.com/cyberelf/guitar-studio/raw/refs/heads/main/dist/index.html) · [下载完整项目 ZIP](https://github.com/cyberelf/guitar-studio/archive/refs/heads/main.zip)

将 [dist/index.html](dist/index.html) 保存到电脑，用浏览器打开即可。模型和音频都在文件中，无需安装依赖。推荐使用支持 WebGL 2 的浏览器。设备无法创建 3D 上下文时，仍可使用二维指板、六线谱和播放器。

内置十首单音教学曲目，另有 C 大调、G 大调和 E 小调五声音阶练习。

## 操作指南

- 在「曲谱库」搜索曲名，或切换到「音阶」。《卡农》采用缩编旋律，《晚风》是分解和弦练习。
- 整曲模式用空格播放或暂停，可调到 0.25 至 2 倍速，开启节拍器或循环。时间轴标注原速位置，曲名下方的 BPM 显示变速后的速度。
- 逐音模式用左右方向键切换，空格重听。点击六线谱上的数字也能跳转。谱上数字是品位，紫色圆点中的数字是左手指号，橙色字母是右手指法。
- 「双手演示」默认开启。指尖位置根据曲谱和琴弦高度计算，手腕和手指会在下一个音之前换位。可拖动旋转、双指捏合缩放，用 Shift 加拖动平移。切换到左手或右手近景可以观察对应动作。再次点击「双手演示」即可隐藏双手。

## 进阶曲目

点「曲谱库」里的「进阶及以上」即可找到四首摇滚乐曲的教学选段。均使用标准调弦，建议从 0.5 倍速起练。

| 曲目 | 练习重点 |
| --- | --- |
| Hotel California（加州旅馆） · Eagles | 对照小节号旁的和弦名练习。第 1 至 8 小节是主歌和弦进行，第 9 至 16 小节转入副歌，第 17 小节起练习高把位琶音和下行换把。 |
| Stairway to Heaven · Led Zeppelin | 前奏低音从四弦第 7 品逐品降到第 3 品。原本同时奏响的低音和高音拆开示范。 |
| Nothing Else Matters · Metallica | 以八分音符为一拍，6/8 拍按前三拍、后三拍两组数。保持空弦节奏，插入高音旋律。 |
| Sweet Child O' Mine · Guns N' Roses | 在第 12 至 15 品交替使用右手食指和中指跨弦。保留原曲的品位，标准调弦下比降半音调弦的原版高半音。 |

## 导入 JSON 曲谱

打开「曲谱库 → 导入曲目」，选择本地 JSON 文件或粘贴内容。可以点「填入示例」直接试弹，或下载 [JSON 模板](examples/song.json) 修改。核对预览，再点「导入并练习」。

最简曲谱只需曲名和小节数组。

```json
{
  "title": "上行练习",
  "bars": ["C4 D4 E4 F4", "G4 A4 G4/2"]
}
```

每个小节写成一个字符串，用空格分隔单音。以 `B3@3:4~i/0.5` 为例，除音高外其余部分均可按顺序省略。

| 写法 | 含义 |
| --- | --- |
| `B3` | 科学音高，使用大写字母 A–G，可加升号 #，例如 F#4。音域 E2–C6。 |
| `@3` | 第 3 弦。1 弦最细，6 弦最粗。标准调弦，0 至 20 品。省略时自动选择能弹出该音的最细弦。 |
| `:4` | 左手小指。空弦为 0，1 至 4 依次为食指、中指、无名指、小指。 |
| `~i` | 右手食指。p、i、m、a 依次为拇指、食指、中指、无名指。 |
| `/0.5` | 半拍。默认 1 拍，支持 0.25 拍的正整数倍。每小节须满拍。 |

可选字段如下。

| 字段 | 取值 |
| --- | --- |
| `artist`、`key` | 作者、调号，默认「未署名」「未标调」。调号仅用于显示。 |
| `meter`、`bpm` | 默认 `"4/4"` 和 `90`。分子为 1–12，分母为 4 或 8。速度为 20–300 的整数，按分母计拍。例如 6/8 每小节 6 拍，每拍为一个八分音符。 |
| `level` | 入门、初级（默认）、进阶、高级或音阶。 |
| `picking` | `auto`（默认）在低音弦用拇指，高音弦交替拨弦。`arp` 按弦分配手指，`alternate` 用食指和中指交替拨弦。单音的 `~` 指法优先。 |
| `chords` | 与小节数相同的和弦名数组。仅作标注，可用空字符串跳过某小节。 |

每个 UTF-8 JSON 文件限一首单音曲谱，最多 256 KiB、1000 小节。缺少对应弦品录音时会合成拨弦音。导入曲谱的时值始终以拍为单位，与右手模式无关。

曲目保存在当前浏览器的本地存储中，可在「已导入」里查找或移除。同名且作者相同的导入曲目可替换，内置曲目不受影响。清除浏览器数据或移动离线网页可能使记录不可用，请保留原文件。

## 源码和构建

使用 Node.js 22 或更高版本。在项目目录中安装锁定的依赖、执行测试并构建。构建脚本使用操作系统的临时目录生成中间文件，完成后只保留单文件成品。打包时会把脚本、音频和授权文本嵌入 HTML，练习不需要访问网络。

```sh
npm ci
npm test
npm run build
```

GitHub Pages 从 `gh-pages` 分支的根目录发布。更新网站时，将构建好的 [dist/index.html](dist/index.html) 同步到该分支的根目录，并保留 `.nojekyll`。

- [src/music.js](src/music.js) 定义曲目、小节和指法，摇滚选段见 [src/rock.js](src/rock.js)。音符采用科学音高记号，可用 `@` 指定琴弦、`:` 指定左手指号、`/` 指定时值。内置普通曲目以拍为单位，`arp` 和 `alternate` 以八分音符为单位。例如 `A3@4:3/2` 在分解和弦练习中表示左手无名指按四弦第 7 品，弹一个四分音符。标准调弦是从低到高 E2、A2、D3、G3、B3、E4。内置曲目的录音位于 assets/notes。
- [src/guitar.js](src/guitar.js)、[src/materials.js](src/materials.js)、[src/hands.js](src/hands.js) 和 [src/view.js](src/view.js) 生成琴体、材质、双手姿态和交互镜头。品位按十二平均律下的弦长比例定位。
- [src/main.js](src/main.js) 以 Web Audio 时钟调度音符、节拍和画面。[src/audio.js](src/audio.js) 解码采样并处理释放和混响。
- [tests/music.test.js](tests/music.test.js) 检查小节长度、音高与弦品映射、采样完整性、时间轴边界和音阶顺序。[tests/hands.test.js](tests/hands.test.js) 检查手部网格、指尖落点和拨弦动作。[tests/import.test.js](tests/import.test.js) 检查 JSON 模板、曲谱解析和错误提示。

## 双手模型

[src/hand-rig.js](src/hand-rig.js) 从手指长度和触弦目标求解弯曲角度。左右手共用一份右手绑定数据，左手沿琴颈横截面方向镜像。每只手有 17 根骨骼，分别控制前臂、手掌和五指的 15 个指节。动画在局部关节旋转之间插值并重建关节坐标，保持指骨长度。指尖接触点由末节皮肤顶点计算。姿势用于单音示范，未模拟指腹受力变形或任意两根手指间的碰撞。

[assets/hand.bin](assets/hand.bin) 保存前臂和手部网格。原始四边形网格经过两轮 Catmull–Clark 细分，每个顶点保留权重最大的 4 根骨骼。以腕部为原点，单位为毫米。数据按小端排列，顺序为两个 uint32 计数（顶点数和索引数）、15 对 float32 指骨端点、三分量 int16 位置（放大 128 倍）、归一化 uint16 UV、四分量 uint8 骨骼编号与归一化权重、四分量 int8 法线与遮蔽系数、uint16 三角形索引。[src/skin.js](src/skin.js) 使用手部纹理和静止坐标计算皮肤细节、指甲与袖口。

## 素材

手部网格和权重来自 [MakeHuman Community MPFB](https://github.com/makehumancommunity/mpfb2/tree/master/src/mpfb/data) 的 base.obj 和 standard 默认骨架。纹理只保留了 [MakeHuman 系统素材包](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) 中 young_caucasian_male2 的手和前臂贴图区域。[核心图形素材以 CC0 发布](https://static.makehumancommunity.org/about/license.html)。

钢弦吉他录音来自 [Meta Open Sound 的 Meta Steel Guitar](https://github.com/facebookincubator/Meta-open-sound/tree/main/systems/instruments/meta-steel-guitar)，使用 Vel02 层，裁剪起音、调整增益并转为单声道 MP3。许可见 [CC0](assets/CC0.txt)。

3D 渲染采用 [Three.js](assets/THREE-LICENSE.txt)，图标采用 [Lucide](assets/LUCIDE-LICENSE.txt)。吉他模型、程序化木纹和曲目封面均在本项目中绘制。
