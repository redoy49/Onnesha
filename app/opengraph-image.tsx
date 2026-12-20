import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const alt = "Onnesha — AI & Tech, Education, Islam & Narsingdi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadLogoDataUrl(): Promise<string | null> {
  try {
    const file = await readFile(path.join(process.cwd(), "public", "onnesha_logo.png"));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function OpenGraphImage() {
  const logoSrc = await loadLogoDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 82% 18%, rgba(163, 230, 53, 0.24), transparent 44%), radial-gradient(circle at 14% 88%, rgba(132, 204, 22, 0.14), transparent 42%), #0b1120",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoSrc}
              width={64}
              height={64}
              alt="Onnesha"
              style={{
                borderRadius: "9999px",
                background: "#ffffff",
                objectFit: "contain",
              }}
            />
          ) : null}
          <span
            style={{
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#f8fafc",
            }}
          >
            ONNESHA
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#f8fafc",
            }}
          >
            Insightful Bangla &amp; English Stories
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: "#cbd5e1",
              lineHeight: 1.4,
            }}
          >
            Practical guides, reflections, and local dispatches curated for curious readers in Bangladesh and beyond.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {["AI & Tech", "Education", "Islam", "Narsingdi"].map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  padding: "10px 22px",
                  borderRadius: "9999px",
                  fontSize: 20,
                  fontWeight: 600,
                  background: pill === "AI & Tech" ? "#a3e635" : "rgba(255,255,255,0.08)",
                  color: pill === "AI & Tech" ? "#0f172a" : "#e2e8f0",
                  border:
                    pill === "AI & Tech"
                      ? "1px solid #a3e635"
                      : "1px solid rgba(255,255,255,0.16)",
                }}
              >
                {pill}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 20, color: "#94a3b8" }}>
            onneshax.vercel.app
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
