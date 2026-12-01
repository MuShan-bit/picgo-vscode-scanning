# PicGo Markdown Scanner

<p align="center">
  <img src="./assets/logo.png" alt="PicGo Markdown Scanner logo" width="128" height="128">
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=mushan-bit.picgo-vscode-scanning"><img src="https://img.shields.io/visual-studio-marketplace/v/mushan-bit.picgo-vscode-scanning?label=VS%20Marketplace" alt="VS Code Marketplace version"></a>
  <a href="https://marketplace.visualstudio.com/items?itemName=mushan-bit.picgo-vscode-scanning"><img src="https://img.shields.io/visual-studio-marketplace/i/mushan-bit.picgo-vscode-scanning?label=installs" alt="VS Code Marketplace installs"></a>
  <a href="https://github.com/MuShan-bit/picgo-vscode-scanning/releases"><img src="https://img.shields.io/github/v/release/MuShan-bit/picgo-vscode-scanning" alt="GitHub release"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/MuShan-bit/picgo-vscode-scanning" alt="License"></a>
</p>

<p align="center">
  <a href="./README.md">English</a> | <a href="./README.zh-CN.md">简体中文</a>
</p>

VS Code extension that scans the current `.md` or `.mdx` file, uploads all local image references to PicGo Server, and replaces those references with the uploaded URLs.

## Features

- Command Palette command: `PicGo: Upload Images in Current Markdown File`
- Works in standard Text Editor, custom Markdown editors (such as Markdown Editor / custom preview editors), Diff editors, and Markdown Preview tabs
- Editor, editor tab, and Explorer right-click menu entries for `.md` and `.mdx` files
- Scans local image references in:
  - Markdown image syntax
  - Markdown reference definitions: `[logo]: ./logo.png`
  - HTML image tags with `src`
  - MDX image tags with `src`
  - Obsidian-style embeds: `![[image.png]]`
- Uploads through PicGo Server JSON API: `POST /upload` with `{ "list": ["path"] }`

## Configuration

Set `picgoMarkdownUploader.serverUrl` in VS Code settings.

Default:

```json
{
  "picgoMarkdownUploader.serverUrl": "http://127.0.0.1:36677"
}
```

PicGo Server must be enabled in the PicGo app before running the command.

## Development

```bash
npm install
npm test
npm run compile
```

## License

MIT
