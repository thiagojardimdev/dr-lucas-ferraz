import type { MetadataRoute } from "next";

/** Consultório fictício: fica fora do Google para ninguém procurar por ele achando que existe. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
