export interface ImageReference {
  id: string;
  rawPath: string;
  filePathPart: string;
  replaceStart: number;
  replaceEnd: number;
  kind: 'markdown' | 'reference' | 'html' | 'mdx' | 'wiki';
}

interface MatchCandidate {
  rawPath: string;
  replaceStart: number;
  replaceEnd: number;
  kind: ImageReference['kind'];
}

const REMOTE_OR_NON_FILE_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;
const IMAGE_EXT_RE = /\.(?:apng|avif|bmp|gif|ico|jpe?g|png|svg|tiff?|webp)(?:[?#].*)?$/i;

export function extractLocalImageReferences(markdown: string): ImageReference[] {
  const candidates = [
    ...findMarkdownInlineImages(markdown),
    ...findReferenceDefinitions(markdown),
    ...findHtmlLikeImages(markdown),
    ...findWikiImages(markdown)
  ].sort((a, b) => a.replaceStart - b.replaceStart);

  return candidates
    .filter((candidate) => isLocalImagePath(candidate.rawPath))
    .map((candidate, index) => ({
      ...candidate,
      id: `image-${index}`,
      filePathPart: stripQueryAndHash(candidate.rawPath)
    }));
}

export function replaceImageReferences(markdown: string, replacements: Map<string, string>): string {
  const references = extractLocalImageReferences(markdown)
    .filter((reference) => replacements.has(reference.id))
    .sort((a, b) => b.replaceStart - a.replaceStart);

  let updated = markdown;
  for (const reference of references) {
    const replacement = replacements.get(reference.id);
    if (!replacement) {
      continue;
    }
    const value = reference.kind === 'wiki' ? `![](${replacement})` : replacement;
    updated = `${updated.slice(0, reference.replaceStart)}${value}${updated.slice(reference.replaceEnd)}`;
  }

  return updated;
}

function findMarkdownInlineImages(markdown: string): MatchCandidate[] {
  const matches: MatchCandidate[] = [];
  const inlineRe = /!\[[^\]\n]*]\(\s*(<[^>\n]+>|[^)\s]+)(?:\s+["'][^)\n]*["'])?\s*\)/g;
  let match: RegExpExecArray | null;

  while ((match = inlineRe.exec(markdown))) {
    const rawToken = match[1];
    const rawPath = unwrapAngleBrackets(rawToken);
    const tokenOffset = match[0].indexOf(rawToken);
    const tokenStart = match.index + tokenOffset + (rawToken.startsWith('<') ? 1 : 0);
    matches.push({
      rawPath,
      replaceStart: tokenStart,
      replaceEnd: tokenStart + rawPath.length,
      kind: 'markdown'
    });
  }

  return matches;
}

function findReferenceDefinitions(markdown: string): MatchCandidate[] {
  const matches: MatchCandidate[] = [];
  const referenceRe = /^[ \t]{0,3}\[[^\]\n]+]:[ \t]*(<[^>\n]+>|\S+)/gm;
  let match: RegExpExecArray | null;

  while ((match = referenceRe.exec(markdown))) {
    const rawToken = match[1];
    const rawPath = unwrapAngleBrackets(rawToken);
    const tokenOffset = match[0].indexOf(rawToken);
    const tokenStart = match.index + tokenOffset + (rawToken.startsWith('<') ? 1 : 0);
    matches.push({
      rawPath,
      replaceStart: tokenStart,
      replaceEnd: tokenStart + rawPath.length,
      kind: 'reference'
    });
  }

  return matches;
}

function findHtmlLikeImages(markdown: string): MatchCandidate[] {
  const matches: MatchCandidate[] = [];
  const tagRe = /<(img|Image)\b[^>]*\bsrc\s*=\s*(["'])([^"']+)\2[^>]*>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRe.exec(markdown))) {
    const rawPath = match[3];
    const tokenOffset = match[0].indexOf(rawPath);
    matches.push({
      rawPath,
      replaceStart: match.index + tokenOffset,
      replaceEnd: match.index + tokenOffset + rawPath.length,
      kind: match[1] === 'Image' ? 'mdx' : 'html'
    });
  }

  return matches;
}

function findWikiImages(markdown: string): MatchCandidate[] {
  const matches: MatchCandidate[] = [];
  const wikiRe = /!\[\[([^\]\n|]+)(?:\|[^\]\n]+)?\]\]/g;
  let match: RegExpExecArray | null;

  while ((match = wikiRe.exec(markdown))) {
    matches.push({
      rawPath: match[1],
      replaceStart: match.index,
      replaceEnd: match.index + match[0].length,
      kind: 'wiki'
    });
  }

  return matches;
}

function isLocalImagePath(rawPath: string): boolean {
  const path = rawPath.trim();
  return path.length > 0 && !REMOTE_OR_NON_FILE_RE.test(path) && IMAGE_EXT_RE.test(path);
}

function stripQueryAndHash(rawPath: string): string {
  const queryIndex = rawPath.search(/[?#]/);
  return queryIndex === -1 ? rawPath : rawPath.slice(0, queryIndex);
}

function unwrapAngleBrackets(value: string): string {
  return value.startsWith('<') && value.endsWith('>') ? value.slice(1, -1) : value;
}
