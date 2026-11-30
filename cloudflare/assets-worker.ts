interface Fetcher {
  fetch(input: Request | string): Promise<Response>;
}

export interface Env {
  ASSETS?: Fetcher;
}

const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';
const CONTENT_CACHE_CONTROL = 'public, max-age=3600, stale-while-revalidate=86400';

/**
 * Fallback Worker for static asset routes (/assets/*, /posts-content/*, /course-lessons/*).
 * Current-build files are served directly by Cloudflare Workers Static Assets before this code runs.
 * Only legacy-build chunks (from tabs left open across deployments) reach this Worker and fall back
 * to the Plesk origin, while strictly rejecting any HTML bot-challenge/SPA fallback responses.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const url = new URL(request.url);

    // Check asset binding first if invoked directly
    if (env.ASSETS) {
      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status !== 404) {
        return assetResponse;
      }
    }

    // Fallback to Plesk origin for older hashed chunks still open in user tabs
    const originResponse = await fetch(request);
    const contentType = (originResponse.headers.get('content-type') || '').toLowerCase();

    // Never allow an HTML bot interstitial ("One moment, please...") or SPA fallback to masquerade as JS/CSS/JSON
    if (contentType.includes('text/html')) {
      return new Response('Asset temporarily unavailable (origin returned HTML)', {
        status: 503,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store, max-age=0',
          'x-vne-asset-guard': 'blocked-html-fallback',
        },
      });
    }

    const headers = new Headers(originResponse.headers);
    if (originResponse.ok) {
      headers.set(
        'cache-control',
        url.pathname.startsWith('/assets/') ? IMMUTABLE_CACHE_CONTROL : CONTENT_CACHE_CONTROL,
      );
    } else {
      headers.set('cache-control', 'no-store, max-age=0');
    }

    return new Response(originResponse.body, {
      status: originResponse.status,
      statusText: originResponse.statusText,
      headers,
    });
  },
};
