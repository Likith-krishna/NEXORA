import type { INestApplication } from '@nestjs/common';
import type { EnvironmentVariables } from '../../config/env.validation.js';

interface RequestLike {
  secure?: boolean;
}

interface ResponseLike {
  setHeader(name: string, value: string): void;
}

interface ExpressLike {
  disable(setting: string): void;
  set(setting: string, value: unknown): void;
  use(
    handler: (req: RequestLike, res: ResponseLike, next: () => void) => void,
  ): void;
}

/**
 * Content Security Policy for the single-origin deployment. The static web
 * client (frontend/dist, served from STATIC_DIR by serveStaticSite) loads its
 * scripts and stylesheets as same-origin files, talks only to its own /api,
 * and reaches the wallet through the injected provider (not the network), so
 * nothing outside 'self' is needed. `style-src 'self'` blocks inline `style`
 * attributes in the client's generated HTML; the client re-applies those
 * styles through the CSSOM (element.style), which CSP does not restrict.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/**
 * The policy with one extra `connect-src` origin: the public JSON-RPC URL the
 * server publishes to browsers (CHAIN_PUBLIC_RPC_URL, never CHAIN_RPC_URL).
 * The client reads balances through it, and local test wallets send through
 * it. MetaMask's own RPC traffic is not subject to the page's CSP. Only the
 * URL's origin is added, and only for an http(s) URL; anything else leaves
 * the base policy unchanged.
 */
export function contentSecurityPolicy(publicRpcUrl?: string | null): string {
  let origin: string | null = null;
  try {
    const u = publicRpcUrl ? new URL(publicRpcUrl) : null;
    if (u && (u.protocol === 'https:' || u.protocol === 'http:'))
      origin = u.origin;
  } catch {
    origin = null;
  }
  if (!origin) return CONTENT_SECURITY_POLICY;
  return CONTENT_SECURITY_POLICY.replace(
    "connect-src 'self'",
    `connect-src 'self' ${origin}`,
  );
}

export const PERMISSIONS_POLICY =
  'camera=(), microphone=(), geolocation=(), payment=(), usb=()';

/** Two years, as hstspreload.org recommends; sent only on HTTPS responses. */
export const STRICT_TRANSPORT_SECURITY = 'max-age=63072000; includeSubDomains';

/**
 * HTTP hardening shared by the server and the e2e tests: strict CORS (explicit
 * origins, methods and headers; no cookies), security headers and an opt-in
 * trust-proxy setting so rate limits and the HTTPS check see the real client.
 */
export function applyHttpSecurity(
  app: INestApplication,
  env: Pick<EnvironmentVariables, 'CORS_ORIGINS' | 'TRUST_PROXY'> & {
    publicRpcUrl?: string | null;
  },
): void {
  const http = app.getHttpAdapter().getInstance() as ExpressLike;
  const csp = contentSecurityPolicy(env.publicRpcUrl);
  http.disable('x-powered-by');
  if (env.TRUST_PROXY) http.set('trust proxy', 1);
  http.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', PERMISSIONS_POLICY);
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'no-store');
    // req.secure is true for a direct TLS connection, or, with TRUST_PROXY, when
    // the proxy (Cloud Run's front end) says the client used HTTPS. Browsers
    // ignore HSTS over plain HTTP, and local development stays on HTTP.
    if (req.secure)
      res.setHeader('Strict-Transport-Security', STRICT_TRANSPORT_SECURITY);
    next();
  });
  app.enableCors({
    origin: env.CORS_ORIGINS,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
    maxAge: 600,
  });
}
