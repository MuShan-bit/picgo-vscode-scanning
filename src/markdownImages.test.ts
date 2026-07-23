import { describe, expect, it } from 'vitest';
import { extractLocalImageReferences, replaceImageReferences } from './markdownImages';

describe('extractLocalImageReferences', () => {
  it('finds local images in inline markdown, reference definitions, html img tags, and mdx image props', () => {
    const markdown = [
      '![cover](./images/cover.png)',
      '[logo]: assets/logo.svg "Logo"',
      '<img src="../shots/demo.webp" alt="demo" />',
      '<Image src="./public/banner.jpg" />',
      '![remote](https://example.com/a.png)',
      '![anchor](#diagram)',
      ''
    ].join('\n');

    expect(extractLocalImageReferences(markdown).map((item) => item.rawPath)).toEqual([
      './images/cover.png',
      'assets/logo.svg',
      '../shots/demo.webp',
      './public/banner.jpg'
    ]);
  });

  it('keeps query and hash out of filesystem resolution while preserving replace targets', () => {
    const markdown = '![x](./a/b.png?raw=true#hash)';

    const [reference] = extractLocalImageReferences(markdown);

    expect(reference.rawPath).toBe('./a/b.png?raw=true#hash');
    expect(reference.filePathPart).toBe('./a/b.png');
  });
});

describe('replaceImageReferences', () => {
  it('replaces every matched image target with the uploaded url', () => {
    const markdown = [
      '![cover](./cover.png)',
      '[logo]: ./logo.png "Logo"',
      '<img src="./html.png" />',
      '<Image src="./mdx.png" />'
    ].join('\n');

    const references = extractLocalImageReferences(markdown);
    const replaced = replaceImageReferences(markdown, new Map(references.map((ref, index) => [
      ref.id,
      `https://cdn.example.com/${index}.png`
    ])));

    expect(replaced).toContain('![cover](https://cdn.example.com/0.png)');
    expect(replaced).toContain('[logo]: https://cdn.example.com/1.png "Logo"');
    expect(replaced).toContain('<img src="https://cdn.example.com/2.png" />');
    expect(replaced).toContain('<Image src="https://cdn.example.com/3.png" />');
  });
});
