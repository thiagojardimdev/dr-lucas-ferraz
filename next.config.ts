import type { NextConfig } from "next";

/**
 * Content-Security-Policy: só o próprio site e o mapa do Google. 'unsafe-inline' em scripts é exigido pelos scripts
 * de inicialização do Next sem nonce (nonce obrigaria todas as páginas a serem geradas a cada visita).
 * Em desenvolvimento fica só a parte mínima, para não quebrar o recarregamento automático.
 */
function csp() {
  const base = ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"];
  if (process.env.NODE_ENV !== "production") return base.join("; ");
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src https://www.google.com https://maps.google.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    ...base,
  ].join("; ");
}

// Cabeçalhos de segurança aplicados a todas as páginas e rotas.
const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Content-Security-Policy", value: csp() },
];

const privado = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: security },
      // Painel do consultório e link pessoal do paciente: fora dos buscadores e sem cache.
      { source: "/recepcao", headers: privado },
      { source: "/recepcao/:path*", headers: privado },
      { source: "/meu-horario", headers: [...privado, { key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
