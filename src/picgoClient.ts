export type FetchLike = (url: string | URL, init?: RequestInit) => Promise<Response>;

interface PicGoUploadResponse {
  success: boolean;
  result?: string[];
  message?: string;
}

export class PicGoClient {
  private readonly fetcher: FetchLike;
  private readonly uploadUrl: string;

  constructor(serverUrl: string, fetcher: FetchLike = fetch) {
    this.fetcher = fetcher;
    this.uploadUrl = new URL('/upload', normalizeServerUrl(serverUrl)).toString();
  }

  async upload(paths: string[]): Promise<string[]> {
    if (paths.length === 0) {
      return [];
    }

    const response = await this.fetcher(this.uploadUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({ list: paths })
    });

    if (!response.ok) {
      throw new Error(`PicGo Server responded with HTTP ${response.status}.`);
    }

    const payload = await parseUploadResponse(response);
    if (!payload.success) {
      throw new Error(payload.message ?? 'PicGo Server reported upload failure.');
    }
    if (!Array.isArray(payload.result)) {
      throw new Error('PicGo Server response did not include a result URL list.');
    }
    if (payload.result.length !== paths.length) {
      throw new Error(`PicGo Server returned ${payload.result.length} URL(s) for ${paths.length} image(s).`);
    }

    return payload.result;
  }
}

async function parseUploadResponse(response: Response): Promise<PicGoUploadResponse> {
  try {
    return await response.json() as PicGoUploadResponse;
  } catch (error) {
    throw new Error(`PicGo Server returned invalid JSON: ${String(error)}`);
  }
}

function normalizeServerUrl(serverUrl: string): string {
  const trimmed = serverUrl.trim();
  if (!trimmed) {
    throw new Error('PicGo Server address is empty.');
  }
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}
