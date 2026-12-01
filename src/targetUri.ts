import path from 'node:path';

export const SUPPORTED_MARKDOWN_EXTENSIONS = new Set(['.md', '.mdx']);

export interface UriLike {
  readonly scheme: string;
  readonly fsPath: string;
}

export interface TabLike {
  readonly label?: string;
  readonly input: unknown;
}

export interface TextDocumentLike<TUri extends UriLike = UriLike> {
  readonly uri: TUri;
}

export interface TextEditorLike<TUri extends UriLike = UriLike> {
  readonly document: TextDocumentLike<TUri>;
}

export interface TargetResolutionContext<TUri extends UriLike = UriLike> {
  explicitUri?: TUri;
  activeTextEditor?: TextEditorLike<TUri>;
  activeTab?: TabLike;
  visibleTextEditors?: ReadonlyArray<TextEditorLike<TUri>>;
  openTextDocuments?: ReadonlyArray<TextDocumentLike<TUri>>;
  allTabs?: ReadonlyArray<TabLike>;
}

export function resolveTargetMarkdownUri<TUri extends UriLike>(
  context: TargetResolutionContext<TUri>
): TUri | undefined {
  if (context.explicitUri) {
    return isSupportedMarkdownUri(context.explicitUri) ? context.explicitUri : undefined;
  }

  const activeEditorUri = context.activeTextEditor?.document.uri;
  if (activeEditorUri) {
    if (isSupportedMarkdownUri(activeEditorUri)) {
      return activeEditorUri;
    }
    // If a regular local non-markdown file is active in the text editor, do not fall back to another tab.
    if (activeEditorUri.scheme === 'file') {
      return undefined;
    }
  }

  const activeTab = context.activeTab;
  if (!activeTab) {
    return undefined;
  }

  for (const candidate of extractUrisFromTabInput<TUri>(activeTab.input)) {
    if (isSupportedMarkdownUri(candidate)) {
      return candidate;
    }
  }

  if (isMarkdownWebviewInput(activeTab.input)) {
    return resolveMarkdownWebviewUri(activeTab, context);
  }

  return undefined;
}

export function isSupportedMarkdownUri(uri: UriLike | undefined): boolean {
  if (!uri || uri.scheme !== 'file') {
    return false;
  }
  return SUPPORTED_MARKDOWN_EXTENSIONS.has(getLowerExtname(uri.fsPath));
}

export function getLowerExtname(filePath: string): string {
  const dotIndex = filePath.lastIndexOf('.');
  return dotIndex === -1 ? '' : filePath.slice(dotIndex).toLowerCase();
}

function extractUrisFromTabInput<TUri extends UriLike>(input: unknown): TUri[] {
  if (!input || typeof input !== 'object') {
    return [];
  }

  const candidate = input as Record<string, unknown>;
  const uris: TUri[] = [];

  if (isUriLike(candidate.uri)) {
    uris.push(candidate.uri as TUri);
  }
  if (isUriLike(candidate.modified)) {
    uris.push(candidate.modified as TUri);
  }
  if (isUriLike(candidate.original)) {
    uris.push(candidate.original as TUri);
  }

  return uris;
}

function isUriLike(value: unknown): value is UriLike {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.scheme === 'string' && typeof record.fsPath === 'string';
}

function isMarkdownWebviewInput(input: unknown): boolean {
  if (!input || typeof input !== 'object') {
    return false;
  }
  const viewType = (input as Record<string, unknown>).viewType;
  return typeof viewType === 'string' && /markdown/i.test(viewType);
}

function resolveMarkdownWebviewUri<TUri extends UriLike>(
  activeTab: TabLike,
  context: TargetResolutionContext<TUri>
): TUri | undefined {
  const label = activeTab.label?.trim() ?? '';

  const visibleUris = dedupeUris(
    (context.visibleTextEditors ?? [])
      .map((editor) => editor.document.uri)
      .filter((uri) => isSupportedMarkdownUri(uri))
  );

  const visibleLabelMatch = matchUniqueUriByLabel(visibleUris, label);
  if (visibleLabelMatch) {
    return visibleLabelMatch;
  }

  const fallbackCandidates: TUri[] = [];
  for (const tab of context.allTabs ?? []) {
    for (const uri of extractUrisFromTabInput<TUri>(tab.input)) {
      if (isSupportedMarkdownUri(uri)) {
        fallbackCandidates.push(uri);
      }
    }
  }
  for (const doc of context.openTextDocuments ?? []) {
    if (isSupportedMarkdownUri(doc.uri)) {
      fallbackCandidates.push(doc.uri);
    }
  }

  const fallbackLabelMatch = matchUniqueUriByLabel(dedupeUris(fallbackCandidates), label);
  if (fallbackLabelMatch) {
    return fallbackLabelMatch;
  }

  if (visibleUris.length === 1 && !mentionsMarkdownFilename(label)) {
    return visibleUris[0];
  }

  return undefined;
}

function matchUniqueUriByLabel<TUri extends UriLike>(
  uris: ReadonlyArray<TUri>,
  label: string
): TUri | undefined {
  if (!label) {
    return undefined;
  }

  const normalizedLabel = label.toLowerCase();
  const matches = uris.filter((uri) => {
    const baseName = getBaseName(uri.fsPath).toLowerCase();
    return baseName.length > 0 && containsFilenameToken(normalizedLabel, baseName);
  });

  return matches.length === 1 ? matches[0] : undefined;
}

function containsFilenameToken(text: string, filename: string): boolean {
  let startIndex = 0;
  while (startIndex <= text.length - filename.length) {
    const foundIndex = text.indexOf(filename, startIndex);
    if (foundIndex === -1) {
      return false;
    }

    const before = foundIndex > 0 ? text[foundIndex - 1] : '';
    const afterIndex = foundIndex + filename.length;
    const after = afterIndex < text.length ? text[afterIndex] : '';

    if (!isFilenameChar(before) && !isFilenameChar(after)) {
      return true;
    }

    startIndex = foundIndex + 1;
  }

  return false;
}

function isFilenameChar(char: string): boolean {
  return char.length > 0 && /[a-z0-9._-]/.test(char);
}

function mentionsMarkdownFilename(label: string): boolean {
  return /\.mdx?(?:$|[^a-z0-9._-])/i.test(label);
}

function getBaseName(filePath: string): string {
  const normalized = filePath.replace(/\\/g, '/');
  return path.posix.basename(normalized);
}

function dedupeUris<TUri extends UriLike>(uris: ReadonlyArray<TUri>): TUri[] {
  const seen = new Set<string>();
  const unique: TUri[] = [];
  for (const uri of uris) {
    if (!seen.has(uri.fsPath)) {
      seen.add(uri.fsPath);
      unique.push(uri);
    }
  }
  return unique;
}
