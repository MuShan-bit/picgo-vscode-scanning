import { describe, expect, it } from 'vitest';
import { resolveTargetMarkdownUri, UriLike } from './targetUri';

function fileUri(fsPath: string): UriLike {
  return { scheme: 'file', fsPath };
}

function gitUri(fsPath: string): UriLike {
  return { scheme: 'git', fsPath };
}

describe('resolveTargetMarkdownUri', () => {
  it('uses an explicit markdown URI when provided', () => {
    const uri = fileUri('/workspace/docs/guide.md');
    const resolved = resolveTargetMarkdownUri({ explicitUri: uri });
    expect(resolved).toBe(uri);
  });

  it('rejects a non-markdown explicit URI without falling back', () => {
    const resolved = resolveTargetMarkdownUri({
      explicitUri: fileUri('/workspace/src/index.ts'),
      activeTextEditor: { document: { uri: fileUri('/workspace/README.md') } }
    });
    expect(resolved).toBeUndefined();
  });

  it('uses activeTextEditor when editing a markdown file in Text Editor mode', () => {
    const uri = fileUri('/workspace/README.mdx');
    const resolved = resolveTargetMarkdownUri({
      activeTextEditor: { document: { uri } }
    });
    expect(resolved).toBe(uri);
  });

  it('does not fall back when a non-markdown file is active in Text Editor', () => {
    const resolved = resolveTargetMarkdownUri({
      activeTextEditor: { document: { uri: fileUri('/workspace/src/app.ts') } },
      activeTab: {
        label: 'README.md',
        input: { uri: fileUri('/workspace/README.md'), viewType: 'cweijan.markdownViewer' }
      }
    });
    expect(resolved).toBeUndefined();
  });

  it('resolves custom editor tabs such as Markdown Editor when activeTextEditor is undefined', () => {
    const uri = fileUri('/workspace/notes/post.md');
    const resolved = resolveTargetMarkdownUri({
      activeTextEditor: undefined,
      activeTab: {
        label: 'post.md',
        input: { uri, viewType: 'zaaack.markdown-editor' }
      }
    });
    expect(resolved).toBe(uri);
  });

  it('resolves custom editor tabs with uppercase .MD extensions', () => {
    const uri = fileUri('/workspace/README.MD');
    const resolved = resolveTargetMarkdownUri({
      activeTab: {
        label: 'README.MD',
        input: { uri, viewType: 'vscode.markdown.preview.editor' }
      }
    });
    expect(resolved).toBe(uri);
  });

  it('ignores non-markdown custom editor tabs', () => {
    const resolved = resolveTargetMarkdownUri({
      activeTab: {
        label: 'logo.png',
        input: { uri: fileUri('/workspace/assets/logo.png'), viewType: 'imagePreview.previewEditor' }
      }
    });
    expect(resolved).toBeUndefined();
  });

  it('resolves modified file URI from a diff editor tab even if git side is focused', () => {
    const modified = fileUri('/workspace/docs/changelog.md');
    const resolved = resolveTargetMarkdownUri({
      activeTextEditor: { document: { uri: gitUri('/workspace/docs/changelog.md') } },
      activeTab: {
        label: 'changelog.md (Working Tree)',
        input: {
          original: gitUri('/workspace/docs/changelog.md'),
          modified
        }
      }
    });
    expect(resolved).toBe(modified);
  });

  it('resolves built-in Markdown Preview webview tab by matching the unique open markdown document', () => {
    const target = fileUri('/workspace/docs/extra.md');
    const other = fileUri('/workspace/docs/a.md');
    const resolved = resolveTargetMarkdownUri({
      activeTab: {
        label: 'Preview extra.md',
        input: { viewType: 'mainThreadWebview-markdown.preview' }
      },
      openTextDocuments: [{ uri: other }, { uri: target }]
    });
    expect(resolved).toBe(target);
  });

  it('resolves localized Markdown Preview webview tab from visible editors', () => {
    const target = fileUri('/workspace/docs/notes.md');
    const resolved = resolveTargetMarkdownUri({
      activeTab: {
        label: '预览 notes.md',
        input: { viewType: 'mainThreadWebview-markdown.preview' }
      },
      visibleTextEditors: [{ document: { uri: target } }]
    });
    expect(resolved).toBe(target);
  });

  it('returns undefined when Markdown Preview webview matches multiple files with the same basename', () => {
    const resolved = resolveTargetMarkdownUri({
      activeTab: {
        label: 'Preview README.md',
        input: { viewType: 'mainThreadWebview-markdown.preview' }
      },
      openTextDocuments: [
        { uri: fileUri('/workspace/a/README.md') },
        { uri: fileUri('/workspace/b/README.md') }
      ]
    });
    expect(resolved).toBeUndefined();
  });

  it('does not pick an unrelated visible markdown file when preview label names another markdown file', () => {
    const resolved = resolveTargetMarkdownUri({
      activeTab: {
        label: 'Preview missing.md',
        input: { viewType: 'mainThreadWebview-markdown.preview' }
      },
      visibleTextEditors: [{ document: { uri: fileUri('/workspace/other.md') } }]
    });
    expect(resolved).toBeUndefined();
  });
});
