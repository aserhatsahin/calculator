export interface ApiConfig {
  /** Origin of the API. Empty means the page's own origin. */
  baseUrl: string;
  /** How long to wait for a response before giving up. */
  timeoutMs: number;
}

export const defaultApiConfig: ApiConfig = {
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  timeoutMs: 5000,
};
