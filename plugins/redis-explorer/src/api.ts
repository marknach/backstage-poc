import {
  DiscoveryApi,
  FetchApi,
} from '@backstage/core-plugin-api';

export interface RedisKeyEntry {
  key: string;
  type: string;
  value: unknown;
}

export class RedisExplorerClient {
  private readonly discoveryApi: DiscoveryApi;
  private readonly fetchApi: FetchApi;

  constructor(options: { discoveryApi: DiscoveryApi; fetchApi: FetchApi }) {
    this.discoveryApi = options.discoveryApi;
    this.fetchApi = options.fetchApi;
  }

  private async baseUrl(): Promise<string> {
    return await this.discoveryApi.getBaseUrl('redis-explorer');
  }

  async getKeys(): Promise<{ items: RedisKeyEntry[] }> {
    const url = `${await this.baseUrl()}/keys`;
    const response = await this.fetchApi.fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch keys: ${response.statusText}`);
    }
    return response.json();
  }

  async addKey(key: string, value: string): Promise<void> {
    const url = `${await this.baseUrl()}/keys`;
    const response = await this.fetchApi.fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
    if (!response.ok) {
      throw new Error(`Failed to add key: ${response.statusText}`);
    }
  }

  async deleteKey(key: string): Promise<void> {
    const url = `${await this.baseUrl()}/keys/${encodeURIComponent(key)}`;
    const response = await this.fetchApi.fetch(url, { method: 'DELETE' });
    if (!response.ok) {
      throw new Error(`Failed to delete key: ${response.statusText}`);
    }
  }
}
