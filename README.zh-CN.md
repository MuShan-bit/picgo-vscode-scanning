# PicGo Markdown Scanner

<p align="center">
  <img src="./assets/logo.png" alt="PicGo Markdown Scanner logo" width="128" height="128">
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=mushan-bit.picgo-vscode-scanning"><img src="https://img.shields.io/visual-studio-marketplace/v/mushan-bit.picgo-vscode-scanning?label=VS%20Marketplace" alt="VS Code Marketplace 版本"></a>
  <a href="https://marketplace.visualstudio.com/items?itemName=mushan-bit.picgo-vscode-scanning"><img src="https://img.shields.io/visual-studio-marketplace/i/mushan-bit.picgo-vscode-scanning?label=installs" alt="VS Code Marketplace 安装量"></a>
  <a href="https://github.com/MuShan-bit/picgo-vscode-scanning/releases"><img src="https://img.shields.io/github/v/release/MuShan-bit/picgo-vscode-scanning" alt="GitHub Release"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/MuShan-bit/picgo-vscode-scanning" alt="开源协议"></a>
</p>

<p align="center">
  <a href="./README.md">English</a> | <a href="./README.zh-CN.md">简体中文</a>
</p>

一个用于 VS Code 的扩展：扫描当前 `.md` 或 `.mdx` 文件中引用的所有本地图片，通过 PicGo Server 自动上传，并将本地路径替换为上传后的图床 URL。

## 功能特性

- 命令面板命令：`PicGo: Upload Images in Current Markdown File`
- 支持多种 VS Code 编辑器模式：普通文本编辑器、自定义 Markdown 编辑器（如 Markdown Editor、自定义预览编辑器）、Diff 对比视图以及 Markdown 预览标签页
- 支持在编辑器右键菜单、编辑器标签页右键菜单以及资源管理器右键菜单中对 `.md` / `.mdx` 文件直接触发上传
- 自动扫描并替换以下本地图片引用语法：
  - 标准 Markdown 图片语法：`![alt](./image.png)`
  - Markdown 引用式定义：`[logo]: ./logo.png`
  - HTML `<img>` 标签中的 `src` 属性
  - MDX `<Image>` 标签中的 `src` 属性
  - Obsidian / Wiki 风格嵌入语法：`![[image.png]]`
- 同一文件内的重复本地图片自动去重上传
- 通过 PicGo Server JSON API 上传：`POST /upload`，请求体为 `{ "list": ["path"] }`

## 安装

- 在 [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=mushan-bit.picgo-vscode-scanning) 搜索并安装 **PicGo Markdown Scanner**
- 或从 [GitHub Releases](https://github.com/MuShan-bit/picgo-vscode-scanning/releases) 下载 `.vsix` 安装包进行本地安装

## 配置说明

在 VS Code 设置中配置 `picgoMarkdownUploader.serverUrl`：

默认配置：

```json
{
  "picgoMarkdownUploader.serverUrl": "http://127.0.0.1:36677"
}
```

使用前请确保已在 PicGo 应用中开启 **PicGo-Server**。

## 本地开发

```bash
npm install
npm test
npm run compile
```

## 开源协议

MIT
