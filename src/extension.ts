import * as vscode from 'vscode';
import { PicGoClient } from './picgoClient';
import { uploadMarkdownImages } from './uploadWorkflow';

const COMMAND_UPLOAD_CURRENT_FILE = 'picgoMarkdownUploader.uploadCurrentFileImages';
const CONFIG_SECTION = 'picgoMarkdownUploader';
const CONFIG_SERVER_URL = 'serverUrl';
const SUPPORTED_EXTENSIONS = new Set(['.md', '.mdx']);

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand(COMMAND_UPLOAD_CURRENT_FILE, async (uri?: vscode.Uri) => {
      await uploadImagesInCurrentMarkdownFile(uri);
    })
  );
}

export function deactivate(): void {
  // VS Code calls this on extension shutdown; no disposable resources are held.
}

async function uploadImagesInCurrentMarkdownFile(uri?: vscode.Uri): Promise<void> {
  const document = await resolveTargetDocument(uri);
  if (!document) {
    void vscode.window.showWarningMessage('Open a Markdown or MDX file before running PicGo upload.');
    return;
  }

  const serverUrl = vscode.workspace.getConfiguration(CONFIG_SECTION).get<string>(CONFIG_SERVER_URL);
  if (!serverUrl?.trim()) {
    void vscode.window.showErrorMessage('PicGo Server address is not configured.');
    return;
  }

  await vscode.window.withProgress({
    location: vscode.ProgressLocation.Notification,
    title: 'Uploading Markdown images with PicGo',
    cancellable: false
  }, async () => {
    const originalText = document.getText();
    const result = await uploadMarkdownImages(originalText, document.uri.fsPath, new PicGoClient(serverUrl));

    if (result.uploadedCount === 0) {
      void vscode.window.showInformationMessage('No local images found in this Markdown file.');
      return;
    }

    const edit = new vscode.WorkspaceEdit();
    edit.replace(document.uri, fullDocumentRange(document), result.updatedMarkdown);
    const applied = await vscode.workspace.applyEdit(edit);
    if (!applied) {
      throw new Error('VS Code rejected the document edit.');
    }

    await document.save();
    void vscode.window.showInformationMessage(`Uploaded ${result.uploadedCount} image(s) with PicGo.`);
  });
}

async function resolveTargetDocument(uri?: vscode.Uri): Promise<vscode.TextDocument | undefined> {
  const candidateUri = uri ?? vscode.window.activeTextEditor?.document.uri;
  if (!candidateUri || candidateUri.scheme !== 'file') {
    return undefined;
  }
  if (!SUPPORTED_EXTENSIONS.has(getLowerExtname(candidateUri.fsPath))) {
    return undefined;
  }
  return vscode.workspace.openTextDocument(candidateUri);
}

function fullDocumentRange(document: vscode.TextDocument): vscode.Range {
  const lastLine = document.lineAt(document.lineCount - 1);
  return new vscode.Range(new vscode.Position(0, 0), lastLine.range.end);
}

function getLowerExtname(filePath: string): string {
  const dotIndex = filePath.lastIndexOf('.');
  return dotIndex === -1 ? '' : filePath.slice(dotIndex).toLowerCase();
}
