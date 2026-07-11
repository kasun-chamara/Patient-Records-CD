/** @type {import('next').NextConfig} */
const nextConfig = {};

// In dev mode, init OpenNext Cloudflare bindings so getCloudflareContext()
// works inside `next dev` (provides D1, secrets, etc.)
if (process.env.NODE_ENV === "development") {
  const { initOpenNextCloudflareForDev } = require("@opennextjs/cloudflare");
  initOpenNextCloudflareForDev();
}

module.exports = nextConfig;