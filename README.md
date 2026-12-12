# ClickyOtter · 深夜工作台

[访问主页](https://clickyotter.github.io/) · [项目目录](https://clickyotter.github.io/#archive) · [报告失效链接](https://github.com/clickyotter/clickyotter.github.io/issues)

![戴着橙色耳机的水獭在月下湖畔写代码](assets/lakeside.webp)

我的重点项目是 [知迹 LoreTrail](https://clickyotter.github.io/loretrail/)，一个把 AI 编程决策连回原始会话的本地工具。想看一个正在运行的作品，可以从[零柒番剧](https://lingqi-anime.tarokiki.chatgpt.site/)、[模型图鉴](https://model-atlas.tarokiki.chatgpt.site/)或[零柒书境](https://lingqi-books.tarokiki.chatgpt.site/)开始。

两件为创作者做的工具，欢迎直接在浏览器里试用。

- [AI Music Video Skill](https://clickyotter.github.io/ai-music-video-skill/) · 在合成乐段里跳转镜头，感受节拍和切点的关系。
- [回声镜 EchoLens](https://clickyotter.github.io/echolens/) · 切换三组模拟评论和弹幕，读一份视频复盘。

## 设计和实现

项目目录直接写入 HTML，页面加载不请求 GitHub API。访客可以组合使用关键词和分类筛选。Fork 单列上游归属，只有可公开访问的个人作品才进入「随便逛逛」候选。

| 文件 | 职责 |
| --- | --- |
| [index.html](index.html) | 中文介绍、精选卡片、仓库索引与上游链接 |
| [style.css](style.css) | 响应式排版、双门透视、镜头推进、像素星光和湖面反射 |
| [app.js](app.js) | 搜索与筛选、移动菜单、随机访问和 Web Audio 八小节循环 |
| [assets/](assets/) | 为本站生成的像素场景插画，以及单独绘制的水獭图标和字标 |

星图门绕两侧门轴打开，水獭徽章跟着左门离开，月亮和湖面始终留在原位。点击任意位置、滚动或按 Esc 可以跳过。首屏右下角的「重播开场」可再次观看。从带锚点的链接进入时直接展示内容。音乐默认关闭，点击导航栏的音波图标播放。系统开启「减少动态效果」时，页面关闭装饰动画和平滑滚动。

## 交互细节

- 在夜空移动指针会留下像素星光，点一下水面会泛起涟漪。打开湖畔音乐后，灯光跟着节拍呼吸。
- 首次滚动到项目时，知迹光轨和作品插画依次出现。用键盘聚焦链接也能看到反馈。
- 导航下方的金色星标表示阅读进度。筛选仓库后会按新的页面长度重新计算。滚到「关于我」，门上的星图会再次出现。

## 本地预览

需要 Python 3，网页本身没有构建步骤。

```sh
git clone https://github.com/clickyotter/clickyotter.github.io.git
cd clickyotter.github.io
python -m http.server 8080 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8080/>。检查窄屏菜单、筛选计数、无匹配时的重置和音频开关。

## 维护项目目录

新增项目时在 `#archive` 中添加一行，设置 `data-kind`、`data-name` 和 `data-lang`，同步更新静态计数。首推项目的光轨插画来自知迹官网。仅在无需登录即可访问时添加 `.demo` 链接。修改前请用无登录会话测试目标页面。

GitHub Pages 从 `main` 根目录发布，主站使用默认域名 `clickyotter.github.io`。
