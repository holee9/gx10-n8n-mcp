/**
 * HTTP client utilities for GX10 MCP Server
 */

export interface HttpResponse<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export async function httpPost<TRequest, TResponse>(
  url: string,
  body: TRequest,
  timeoutMs: number = 120000
): Promise<HttpResponse<TResponse>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      return {
        ok: false,
        status: response.status,
        error: `HTTP ${response.status}: ${errorText}`,
      };
    }

    const data = await response.json() as TResponse;
    return {
      ok: true,
      status: response.status,
      data,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          ok: false,
          status: 408,
          error: `Request timeout after ${timeoutMs}ms`,
        };
      }
      return {
        ok: false,
        status: 0,
        error: error.message,
      };
    }

    return {
      ok: false,
      status: 0,
      error: 'Unknown error occurred',
    };
  }
}

export async function httpGet<TResponse>(
  url: string,
  timeoutMs: number = 30000
): Promise<HttpResponse<TResponse>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      return {
        ok: false,
        status: response.status,
        error: `HTTP ${response.status}: ${errorText}`,
      };
    }

    const data = await response.json() as TResponse;
    return {
      ok: true,
      status: response.status,
      data,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          ok: false,
          status: 408,
          error: `Request timeout after ${timeoutMs}ms`,
        };
      }
      return {
        ok: false,
        status: 0,
        error: error.message,
      };
    }

    return {
      ok: false,
      status: 0,
      error: 'Unknown error occurred',
    };
  }
}
