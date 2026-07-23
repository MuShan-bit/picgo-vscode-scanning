import path from 'node:path';
import { ImageReference, extractLocalImageReferences, replaceImageReferences } from './markdownImages';
import { PicGoClient } from './picgoClient';

export interface PlannedImageReference extends ImageReference {
  uploadPath: string;
}

export interface UploadPlan {
  references: PlannedImageReference[];
  uploadPaths: string[];
}

export interface UploadResult {
  updatedMarkdown: string;
  uploadedCount: number;
}

export function buildUploadPlan(markdown: string, markdownFilePath: string): UploadPlan {
  const markdownDir = path.dirname(markdownFilePath);
  const seen = new Set<string>();
  const references = extractLocalImageReferences(markdown).map((reference) => ({
    ...reference,
    uploadPath: resolveImagePath(reference.filePathPart, markdownDir)
  }));
  const uploadPaths: string[] = [];

  for (const reference of references) {
    if (!seen.has(reference.uploadPath)) {
      seen.add(reference.uploadPath);
      uploadPaths.push(reference.uploadPath);
    }
  }

  return { references, uploadPaths };
}

export async function uploadMarkdownImages(
  markdown: string,
  markdownFilePath: string,
  picgoClient: PicGoClient
): Promise<UploadResult> {
  const plan = buildUploadPlan(markdown, markdownFilePath);
  if (plan.uploadPaths.length === 0) {
    return { updatedMarkdown: markdown, uploadedCount: 0 };
  }

  const urls = await picgoClient.upload(plan.uploadPaths);
  const urlByPath = new Map(plan.uploadPaths.map((uploadPath, index) => [uploadPath, urls[index]]));
  const replacements = new Map<string, string>();

  for (const reference of plan.references) {
    const url = urlByPath.get(reference.uploadPath);
    if (url) {
      replacements.set(reference.id, url);
    }
  }

  return {
    updatedMarkdown: replaceImageReferences(markdown, replacements),
    uploadedCount: plan.uploadPaths.length
  };
}

function resolveImagePath(rawPath: string, markdownDir: string): string {
  if (path.isAbsolute(rawPath)) {
    return path.normalize(rawPath);
  }
  return path.resolve(markdownDir, rawPath);
}
