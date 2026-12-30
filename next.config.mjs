/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_ASSIST_AVAILABLE: process.env.GEMINI_API_KEY ? "yes" : "no" },
  devIndicators: false,
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),
  outputFileTracingIncludes: {
    "/*": ["./node_modules/sql.js/dist/sql-wasm.wasm", "./research/ventures.sqlite"],
  },
  async headers() {
    const encoded = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.split("_")[2] || "";
    const host = Buffer.from(encoded, "base64").toString().replace(/\$/, "");
    const clerk = /^[a-z0-9.-]+$/i.test(host) ? "https://" + host : "";
    const frames = "https://challenges.cloudflare.com https://*.protect.clerk.com";
    const scriptSource = process.env.NODE_ENV === "development" ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
        { key: "Content-Security-Policy", value: `default-src 'self'; script-src ${scriptSource} ${clerk} ${frames}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://img.clerk.com; font-src 'self' data:; worker-src 'self' blob:; frame-src 'self' ${frames}; connect-src 'self' ${clerk} https://*.protect.clerk.com:* https://img.clerk.com https://clerk-telemetry.com https://*.clerk-telemetry.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` },
      ],
    }];
  },
};

export default nextConfig;
