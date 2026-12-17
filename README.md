# AI通识课 · Produced by Aaron

面向非技术学习者的 36 集中文微课。约 90 分钟，8 个练习室，零代码完成一页纸个人 AI 工作台。

<a id="where-to-watch"></a>
## AI通识课 Produced by Aaron 在哪看？

- **在线直接看（GitHub Pages）**：[https://aaronyyleon-beep.github.io/open-ai-course/](https://aaronyyleon-beep.github.io/open-ai-course/)（可直达[第 01 课](https://aaronyyleon-beep.github.io/open-ai-course/lessons/01.html)与[八个练习室](https://aaronyyleon-beep.github.io/open-ai-course/index.html#labs)）
- **离线本地看**：下载或克隆本仓库后，双击 [site/index.html](site/index.html) 即可离线学习。可以先看[第 01 课 · ChatGPT 真的在“思考”吗？](site/lessons/01.html)，再从首页进入[第 02 课](site/lessons/02.html)。第 01 课保留原始样板，片尾的预告文字未改。第 02 课起可以顺序跳到下一课。

[全部课程](site/index.html#curriculum) · [八个练习室](site/index.html#labs) · [结业实战](site/lessons/36.html) · [导出工作台蓝图](site/labs/lab-08.html#plan)

| 阶段 | 集数 | 练习内容 |
| --- | --- | --- |
| 看懂大模型 | [01–08](site/lessons/01.html) | 概率抽卡、思考预算与来源核查 |
| 看懂 Harness | [09–16](site/lessons/09.html) | 任务环境、注意力与五题验收 |
| 看懂 Skill | [17–24](site/lessons/17.html) | 触发条件、技能组装和安全体检 |
| 工具搭建与 MCP | [25–33](site/lessons/25.html) | 服务接线、流程分工与权限检查 |
| 人机边界与结业 | [34–36](site/lessons/34.html) | 不可委托区、沟通复盘与个人工作台 |

## 如何使用

- 视频位于 `site/videos/`，为 1080p、60 fps 的 H.264 / AAC 文件。海报、讲稿、SRT 和 WebVTT 字幕位于 `site/assets/`。学习页支持倍速、逐句定位、练习和揭晓跳转。
- 第 01 课内嵌练习室 01，其余 7 个位于 `site/labs/`。练习室不要求账号或密钥，浏览器断网也能使用。请使用虚构或脱敏数据，离开前保存作品。参考资料外链需要网络。
- 学习进度保存在当前浏览器。本地文件模式下，浏览器可能隔离不同页面的存储，或不加载第 01 课的独立字幕轨。视频内嵌字幕和逐句讲稿仍可使用。需要独立字幕轨时可用下方本地预览。

## 仅本机预览

在解压后的目录运行以下命令，然后打开 [本地学习站](http://127.0.0.1:8000/)。关闭服务可按 Ctrl+C。

```sh
python3 tools/preview.py
```

站点地图、robots.txt 与 llms.txt 已指向线上地址 `https://aaronyyleon-beep.github.io/open-ai-course/`。如复刻后需要更换网址，替换下面命令中的完整站点根地址再运行：

```sh
python3 tools/release_index.py --base https://aaronyyleon-beep.github.io/open-ai-course/
```

## 包含的文件与许可

学习包包含完整静态站、本机预览脚本、索引生成器和许可说明。教研底稿、动画制作工程、原始音频与生产记录另存于制作端。可通过 [站点地图](site/sitemap.xml) 和 [课程索引](site/llms.txt) 检索页面。

网页与练习室代码按 [MIT License](LICENSE) 开源。课程内容免费供个人学习下载，请保留署名。内容、品牌及第三方素材的使用范围见 [NOTICE.md](NOTICE.md)。
