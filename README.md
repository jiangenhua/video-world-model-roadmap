# 视频世界模型技术演进图谱

[打开可视化网页](https://jiangenhua.github.io/video-world-model-roadmap/) · [配套数据集调研](https://jiangenhua.github.io/video-world-model-survey/)

如果同一段视频里的人或车改做另一个动作，接下来的世界会发生什么变化？这份中文导览用 40 项代表性论文与官方报告，梳理从视频帧预测到动作条件模拟、再到规划与控制的发展。

## 阅读路线

- [发展历程](https://jiangenhua.github.io/video-world-model-roadmap/#history)　切换五个阶段，查看 2015 至 2026 年的代表工作、关键思想和难点。
- [技术路线](https://jiangenhua.github.io/video-world-model-roadmap/#routes)　比较视频生成、潜空间预测、交互式环境和具身仿真的信息流。
- [数据与训练](https://jiangenhua.github.io/video-world-model-roadmap/#training)　通过 [V-JEPA 2 / 2-AC](https://arxiv.org/abs/2506.09985) 理解通用预训练和动作条件后训练如何衔接。
- [评测方法](https://jiangenhua.github.io/video-world-model-roadmap/#evaluation)　从视觉质量、物理合理性、动作响应、长期一致性到可执行性，并介绍 [WBench](https://arxiv.org/abs/2605.25874) 的多轮评测。
- [文献索引](https://jiangenhua.github.io/video-world-model-roadmap/#library)　按研究主题、年份和关键词检索原文。

阶段和研究路线是为方便阅读所作的归纳。不同路线可以并行发展，同一项工作也可能有多个主题。索引时间以论文首次公开或官方发布记录为主。首页路口演示使用手工设定的轨迹说明动作条件预测，未运行推理模型。

## 本地查看

直接打开 `index.html`。网站使用原生 HTML、CSS、JavaScript、SVG 和 Canvas，无构建步骤或第三方前端依赖。除访问外部文献链接外，演示和检索均在本地完成。

- `atlas.js` 存放文献、阶段与各技术路线的说明。
- `main.js` 管理时间线、流程图、文献检索与导航。
- `junction.js` 绘制路口与三条示例路径，支持减少动态效果的系统偏好。
- `style.css` 包含桌面、移动与打印样式。

GitHub Pages 从 `main` 分支的仓库根目录发布。
