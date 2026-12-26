import { createAvailabilityReader, maintenanceResponse } from './availability.mjs';

const analyticsCookie = '__Host-technicsan-no-analytics';
const analyticsCookieAttributes = 'Path=/; Secure; HttpOnly; SameSite=Lax';
const analyticsScriptSources =
  'https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/';

export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': `default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com ${analyticsScriptSources}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://cdn.sanity.io; font-src 'self'; connect-src 'self' https://formspree.io https://challenges.cloudflare.com https://*.google-analytics.com https://*.analytics.google.com https://cloudflareinsights.com; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self' https://formspree.io; frame-ancestors 'none'`,
};

export function createSecurityHeaders(scriptHashes = []) {
  const hashes = scriptHashes.filter((hash) => /^'sha256-[A-Za-z0-9+/]{43}='$/.test(hash));
  return {
    ...securityHeaders,
    'Content-Security-Policy': securityHeaders['Content-Security-Policy'].replace(
      "script-src 'self'",
      ["script-src 'self'", ...hashes].join(' '),
    ),
  };
}

/** Static assets plus canonical redirects; no enquiry storage or mail credentials. */
export function createSiteWorker(
  searchRelease = false,
  aliases = {},
  scriptHashes = [],
  availability = {},
  retiredRoutes = {},
) {
  const responseHeaders = createSecurityHeaders(scriptHashes);
  const optedOutPolicy = responseHeaders['Content-Security-Policy']
    .replace(` ${analyticsScriptSources}`, '')
    .replace(' https://cloudflareinsights.com;', ';');
  const readStatus =
    availability.readStatus ||
    (availability.projectId ? createAvailabilityReader(availability) : undefined);
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const analyticsOptedOut = (request.headers.get('Cookie') || '')
        .split(';')
        .some((cookie) => cookie.trim() === `${analyticsCookie}=1`);
      const headersFor = (response) => {
        const headers = new Headers(response.headers);
        for (const [name, value] of Object.entries(responseHeaders)) headers.set(name, value);
        if (analyticsOptedOut && headers.get('Content-Type')?.startsWith('text/html')) {
          headers.set('Content-Security-Policy', optedOutPolicy);
          headers.set('Cache-Control', 'private, no-store');
        }
        // A released artifact must still remain excluded on Pages preview hostnames.
        if (!searchRelease || url.hostname !== 'technicsan.com')
          headers.set('X-Robots-Tag', 'noindex, follow');
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      };
      if (
        url.hostname === 'www.technicsan.com' ||
        (url.hostname === 'technicsan.com' && url.protocol !== 'https:')
      ) {
        url.protocol = 'https:';
        url.hostname = 'technicsan.com';
        url.port = '';
        return headersFor(Response.redirect(url.href, 308));
      }
      if (
        url.hostname === 'technicsan.com' &&
        request.method === 'GET' &&
        url.pathname === '/analytics-preference/'
      ) {
        const preference = url.searchParams.get('cloudflare');
        if (preference === 'off' || preference === 'on') {
          const value = preference === 'off' ? '1; Max-Age=31536000' : '; Max-Age=0';
          return headersFor(
            new Response(null, {
              status: 303,
              headers: {
                Location: '/en/',
                'Set-Cookie': `${analyticsCookie}=${value}; ${analyticsCookieAttributes}`,
                'Cache-Control': 'private, no-store',
                'X-Robots-Tag': 'noindex, follow',
              },
            }),
          );
        }
      }
      if (url.pathname === '/') {
        if (readStatus && (await readStatus()) === 'maintenance')
          return headersFor(maintenanceResponse(request));
        url.pathname = '/en/';
        return headersFor(Response.redirect(url.href, 301));
      }
      if (readStatus && (await readStatus()) === 'maintenance')
        return headersFor(maintenanceResponse(request));
      const retiredPath = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
      if (Object.hasOwn(retiredRoutes, retiredPath)) {
        const destination = retiredRoutes[retiredPath];
        if (destination) {
          const target = new URL(destination, url.origin);
          target.search = url.search;
          return headersFor(Response.redirect(target.href, 301));
        }
        return headersFor(
          new Response(request.method === 'HEAD' ? null : 'This page has been retired.', {
            status: 410,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'X-Robots-Tag': 'noindex, follow',
            },
          }),
        );
      }
      const target =
        aliases[url.pathname] ||
        aliases[url.pathname.endsWith('/') ? url.pathname : url.pathname + '/'];
      if (target) {
        const next = new URL(target, url.origin);
        next.search = url.search;
        return headersFor(Response.redirect(next.href, 301));
      }
      return headersFor(await env.ASSETS.fetch(request));
    },
  };
}

export default createSiteWorker(
  /*__TECHNICSAN_SEARCH_RELEASE__*/ false,
  /*__TECHNICSAN_ALIASES__*/ {},
  /*__TECHNICSAN_SCRIPT_HASHES__*/ [],
  /*__TECHNICSAN_AVAILABILITY__*/ {},
  /*__TECHNICSAN_TURKISH_RETIREMENT__*/ {},
);
