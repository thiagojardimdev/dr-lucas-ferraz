import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Playfair_Display } from "next/font/google";
import { CONSULTORIO } from "@/lib/consultorio";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const titulo = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["500", "600", "700", "800"], style: ["normal", "italic"] });
const texto = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const descricao =
  "Site de demonstração de um consultório odontológico fictício: tratamentos, agenda ao vivo com horários livres, agendamento online e painel da recepção.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Dr. Lucas Andrade Ferraz | Consultório fictício (demonstração)",
  description: descricao,
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
  openGraph: {
    title: CONSULTORIO.nome,
    description: `${CONSULTORIO.lema} Agende online.`,
    locale: "pt_BR",
    type: "website",
    siteName: CONSULTORIO.nome,
  },
  twitter: { card: "summary_large_image", title: CONSULTORIO.nome, description: CONSULTORIO.lema },
};

export const viewport: Viewport = { themeColor: "#f3f1ec" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable} antialiased`}>
      <body className="font-sans">
        {children}
      </body>
    </html>
  );
}
