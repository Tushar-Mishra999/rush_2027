import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

// fingerprint of everything in public/assets, used as ?v= on every picture (lib/assets.js)
const dir = new URL('./public/assets/', import.meta.url);
const hash = createHash('sha1');
readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => `${f.parentPath ?? f.path}/${f.name}`)
  .sort()
  .forEach((f) => hash.update(f.slice(f.lastIndexOf('/assets/'))).update(readFileSync(f)));

const exporting = process.env.TIINY_EXPORT === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_ASSET_V: hash.digest('hex').slice(0, 8) },
  ...(exporting
    ? { output: 'export', distDir: '.next-tiiny' }
    : {
        // returning visitors load pictures from their own device
        headers: async () => [
          { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
        ],
      }),
};

export default nextConfig;
