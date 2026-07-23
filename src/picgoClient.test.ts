import { describe, expect, it } from 'vitest';
import { PicGoClient } from './picgoClient';

describe('PicGoClient', () => {
  it('posts local image paths to the PicGo Server upload endpoint', async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const client = new PicGoClient('http://127.0.0.1:36677/', async (url, init) => {
      calls.push({ url: String(url), init: init ?? {} });
      return new Response(JSON.stringify({
        success: true,
        result: ['https://cdn.example.com/a.png', 'https://cdn.example.com/b.png']
      }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      });
    });

    const result = await client.upload(['/tmp/a.png', '/tmp/b.png']);

    expect(result).toEqual(['https://cdn.example.com/a.png', 'https://cdn.example.com/b.png']);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('http://127.0.0.1:36677/upload');
    expect(calls[0].init.method).toBe('POST');
    expect(calls[0].init.headers).toEqual({ 'content-type': 'application/json' });
    expect(calls[0].init.body).toBe(JSON.stringify({ list: ['/tmp/a.png', '/tmp/b.png'] }));
  });

  it('throws when PicGo reports failure or an unexpected result count', async () => {
    const client = new PicGoClient('http://127.0.0.1:36677', async () => new Response(JSON.stringify({
      success: true,
      result: ['https://cdn.example.com/a.png']
    }), { status: 200 }));

    await expect(client.upload(['/tmp/a.png', '/tmp/b.png'])).rejects.toThrow(/returned 1 URL/);
  });
});
