import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildUploadPlan } from './uploadWorkflow';

describe('buildUploadPlan', () => {
  it('resolves local referenced images relative to the markdown file and de-duplicates uploads', () => {
    const markdownPath = path.join('/workspace/docs', 'post.md');
    const markdown = [
      '![a](./images/a.png)',
      '![again](images/a.png)',
      '<img src="../shared/b.jpg" />'
    ].join('\n');

    const plan = buildUploadPlan(markdown, markdownPath);

    expect(plan.uploadPaths).toEqual([
      path.resolve('/workspace/docs/images/a.png'),
      path.resolve('/workspace/shared/b.jpg')
    ]);
    expect(plan.references.map((reference) => reference.uploadPath)).toEqual([
      path.resolve('/workspace/docs/images/a.png'),
      path.resolve('/workspace/docs/images/a.png'),
      path.resolve('/workspace/shared/b.jpg')
    ]);
  });
});
