# 秋招投递看板

一个面向秋招求职者的轻量投递管理工具，支持：

- 按进度管理公司和岗位投递
- 每日投递计划
- 求职 Todo（简历、作品集、网申、面试准备等）
- 待跟进和数据概览
- 浏览器本地存储，无需后端即可使用

## 本地运行

这是一个纯静态网站，可以直接打开 `index.html`，也可以使用任意静态服务器：

```bash
python3 -m http.server 4173
```

## GitHub Pages 部署

项目已包含 GitHub Actions 工作流。将仓库推送到 GitHub 后：

1. 打开仓库的 `Settings → Pages`。
2. 将 `Build and deployment → Source` 设置为 `GitHub Actions`。
3. 推送到 `main` 分支，工作流会自动发布网站。

发布地址通常是：

```text
https://<你的用户名>.github.io/<仓库名>/
```

数据保存在每位使用者自己的浏览器本地，不会上传到仓库或服务器。
