import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recepção · Consultório Dr. Lucas Andrade Ferraz",
  robots: { index: false, follow: false, nocache: true },
};

export default function RecepcaoLayout({ children }: LayoutProps<"/recepcao">) {
  return children;
}
