# Changelog

## 0.0.2

- Fixed an issue where running `PicGo: Upload Images in Current Markdown File` from non-text editors (such as `Markdown Editor`, custom Markdown preview editors, Diff editors, or Markdown Preview tabs) failed with `"Open a Markdown or MDX file before running PicGo upload."` (#1).
- Resolved target `.md` / `.mdx` documents from the active VS Code editor tab (`TabInputCustom`, `TabInputText`, `TabInputTextDiff`, `TabInputNotebook`, and Markdown Preview webview tabs) when `activeTextEditor` is unavailable.
- Added editor tab right-click menu (`editor/title/context`) entries for `.md` and `.mdx` files so uploads can also be triggered directly from custom editor tabs.
- Added unit tests covering target Markdown URI resolution across editor modes.
- Added Chinese documentation (`README.zh-CN.md`) and language switch links in `README.md`.

## 0.0.1

- Initial release.
- Scan local images in `.md` and `.mdx` files.
- Upload images through PicGo Server.
- Replace local image references with uploaded URLs.
