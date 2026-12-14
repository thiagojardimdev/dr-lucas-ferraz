/**
 * Endereço público do site, para links absolutos (imagem de compartilhamento, sitemap).
 * Ordem: NEXT_PUBLIC_SITE_URL (domínio próprio, quando houver) → domínio de produção da Vercel → localhost.
 */
/** Domínio próprio configurado em NEXT_PUBLIC_SITE_URL (vazio se não houver ou se estiver em formato errado). */
export function ownSiteUrl() {
  const own = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ?? "";
  return /^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(own) ? own : "";
}

export function siteUrl() {
  const own = ownSiteUrl();
  if (own) return own;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel && /^[a-z0-9.-]+$/i.test(vercel)) return `https://${vercel}`;
  return "http://localhost:3425";
}
