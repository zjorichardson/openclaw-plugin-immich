/**
 * Immich API Client
 * Wrapper around the Immich REST API
 */

export interface SearchParams {
  query?: string;
  personName?: string;
  city?: string;
  state?: string;
  country?: string;
  takenAfter?: string;
  takenBefore?: string;
  type?: "IMAGE" | "VIDEO";
  limit?: number;
}

export class ImmichClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(url: string, apiKey: string) {
    // Normalize URL - remove trailing slash, ensure /api suffix
    this.baseUrl = url.replace(/\/+$/, "");
    if (!this.baseUrl.endsWith("/api")) {
      this.baseUrl += "/api";
    }
    this.apiKey = apiKey;
  }

  private async request<T = unknown>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "x-api-key": this.apiKey,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Immich API error ${response.status}: ${text}`);
    }

    return response.json() as Promise<T>;
  }

  /**
   * Search for assets using smart search (CLIP) or metadata filters
   */
  async search(params: SearchParams): Promise<unknown> {
    const body: Record<string, unknown> = {};

    if (params.query) {
      body.query = params.query;
    }
    if (params.city) body.city = params.city;
    if (params.state) body.state = params.state;
    if (params.country) body.country = params.country;
    if (params.takenAfter) body.takenAfter = params.takenAfter;
    if (params.takenBefore) body.takenBefore = params.takenBefore;
    if (params.type) body.type = params.type;
    if (params.personName) body.personIds = []; // Will need to resolve person ID first

    // Use smart search endpoint for semantic queries, metadata search otherwise
    const endpoint = params.query ? "/search/smart" : "/search/metadata";
    
    const result = await this.request<{ assets: { items: unknown[] } }>(endpoint, {
      method: "POST",
      body: JSON.stringify({
        ...body,
        size: params.limit || 20,
      }),
    });

    return result.assets?.items || result;
  }

  /**
   * List all albums
   */
  async listAlbums(shared?: boolean): Promise<unknown[]> {
    const params = shared !== undefined ? `?shared=${shared}` : "";
    return this.request<unknown[]>(`/albums${params}`);
  }

  /**
   * Get album details including assets
   */
  async getAlbum(albumId: string): Promise<unknown> {
    return this.request<unknown>(`/albums/${albumId}`);
  }

  /**
   * Get asset details
   */
  async getAsset(assetId: string): Promise<unknown> {
    return this.request<unknown>(`/assets/${assetId}`);
  }

  /**
   * Get URL for asset thumbnail or original
   */
  getAssetUrl(assetId: string, type: "thumbnail" | "original"): string {
    if (type === "thumbnail") {
      return `${this.baseUrl}/assets/${assetId}/thumbnail?size=preview`;
    }
    return `${this.baseUrl}/assets/${assetId}/original`;
  }

  /**
   * List recognized people
   */
  async listPeople(withHidden = false): Promise<unknown> {
    return this.request<unknown>(`/people?withHidden=${withHidden}`);
  }

  /**
   * Get server statistics
   */
  async getStats(): Promise<unknown> {
    return this.request<unknown>("/server/statistics");
  }

  /**
   * Get random assets
   */
  async getRandom(count = 1): Promise<unknown[]> {
    return this.request<unknown[]>(`/assets/random?count=${Math.min(count, 100)}`);
  }

  /**
   * Get server version info
   */
  async getServerInfo(): Promise<unknown> {
    return this.request<unknown>("/server/version");
  }
}
