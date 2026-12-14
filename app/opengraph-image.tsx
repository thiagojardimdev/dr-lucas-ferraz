import { ImageResponse } from "next/og";
import { CONSULTORIO } from "@/lib/consultorio";

export const alt = `${CONSULTORIO.nome}, consultório fictício de demonstração. ${CONSULTORIO.lema}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dente = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M9.2 3.6c2.3 0 3.6 1.1 6.8 1.1s4.5-1.1 6.8-1.1c4 0 6.6 3.3 6 8.3-.4 3.3-1.6 5.6-2.5 8.6-.9 3.2-1.2 8.2-3.4 8.2-2.4 0-2.2-6.3-4.1-8.6-.7-.9-1.5-.9-2.2 0-1.9 2.3-1.7 8.6-4.1 8.6-2.2 0-2.5-5-3.4-8.2-.9-3-2.1-5.3-2.5-8.6-.6-5 2-8.3 6-8.3Z" fill="none" stroke="#d4553e" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
).toString("base64")}`;

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f3f1ec", color: "#141414", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: -2 }}>LAF</div>
            <div style={{ display: "flex", flexDirection: "column", borderLeft: "2px solid #c9c4ba", paddingLeft: 18 }}>
              <div style={{ fontSize: 26, fontWeight: 600 }}>Dr. Lucas Andrade Ferraz</div>
              <div style={{ fontSize: 16, letterSpacing: 4, color: "#57534c" }}>ODONTOLOGIA ESTÉTICA E REABILITADORA</div>
            </div>
          </div>
          <div style={{ fontSize: 68, marginTop: 60, lineHeight: 1.05, maxWidth: 760, fontStyle: "italic", fontWeight: 700 }}>
            Cuidado sem pressa para cada sorriso.
          </div>
          <div style={{ display: "flex", marginTop: "auto", fontSize: 24, color: "#57534c", letterSpacing: 3 }}>
            CONSULTÓRIO FICTÍCIO · DEMONSTRAÇÃO
          </div>
        </div>
        <div style={{ display: "flex", width: 300, alignItems: "center", justifyContent: "center" }}>
          <img src={dente} width={260} height={260} alt="" />
        </div>
      </div>
    ),
    size,
  );
}
