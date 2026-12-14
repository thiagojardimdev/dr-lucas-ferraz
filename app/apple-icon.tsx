import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const dente = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M9.2 3.6c2.3 0 3.6 1.1 6.8 1.1s4.5-1.1 6.8-1.1c4 0 6.6 3.3 6 8.3-.4 3.3-1.6 5.6-2.5 8.6-.9 3.2-1.2 8.2-3.4 8.2-2.4 0-2.2-6.3-4.1-8.6-.7-.9-1.5-.9-2.2 0-1.9 2.3-1.7 8.6-4.1 8.6-2.2 0-2.5-5-3.4-8.2-.9-3-2.1-5.3-2.5-8.6-.6-5 2-8.3 6-8.3Z" fill="none" stroke="#f3f1ec" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
).toString("base64")}`;

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#141414" }}>
        <img src={dente} width={112} height={112} alt="" />
      </div>
    ),
    size,
  );
}
