import { ImageResponse } from "next/og";

export const alt =
  "Nodus Labs — Basaltium (BSL-01) Hardwired Edge AI Silicon · 0 MB External VRAM · < 1 ms Latency";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 82% 24%, rgba(41,151,255,0.22), transparent 52%), radial-gradient(circle at 22% 85%, rgba(201,180,154,0.16), transparent 50%), linear-gradient(145deg, #0A0B0E 0%, #111318 55%, #060709 100%)",
          color: "#F5F5F7",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Top Row: Brand & Flagship Tag */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "#1C1D22",
                border: "1px solid rgba(255,255,255,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 700,
                color: "#F5F5F7",
              }}
            >
              N
            </div>
            <div style={{ display: "flex", gap: "8px", fontSize: "20px", letterSpacing: "0.14em" }}>
              <span style={{ fontWeight: 700, color: "#FFFFFF" }}>NODUS</span>
              <span style={{ fontWeight: 400, color: "#A1A1A6" }}>LABS</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.14)",
              fontSize: "16px",
              color: "#C9B49A",
              fontWeight: 600,
            }}
          >
            <span>BASALTIUM · BSL-01</span>
          </div>
        </div>

        {/* Middle Row: Hero Copy + Sculpted Chip Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "48px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "700px" }}>
            <div
              style={{
                fontSize: "62px",
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                color: "#FFFFFF",
              }}
            >
              Trained models, built directly into silicon.
            </div>
            <div
              style={{
                marginTop: "22px",
                fontSize: "24px",
                lineHeight: 1.45,
                color: "#98989D",
              }}
            >
              Basaltium (BSL-01) hardwired Edge AI silicon by Nodus Labs. No
              external RAM and no cooling fans.
            </div>
          </div>

          {/* Sculpted BSL-01 Package Visual */}
          <div
            style={{
              width: "260px",
              height: "260px",
              borderRadius: "36px",
              background:
                "linear-gradient(135deg, #32343B 0%, #1A1C22 52%, #0E1014 100%)",
              border: "2px solid rgba(255,255,255,0.22)",
              boxShadow: "0 28px 70px rgba(0,0,0,0.75)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
            }}
          >
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: "#F5F5F7",
              }}
            >
              BASALTIUM
            </div>
            <div
              style={{
                marginTop: "10px",
                fontSize: "19px",
                fontWeight: 600,
                letterSpacing: "0.16em",
                color: "#C9B49A",
              }}
            >
              BSL-01
            </div>
            <div
              style={{
                marginTop: "20px",
                padding: "6px 14px",
                borderRadius: "999px",
                background: "rgba(48,209,88,0.14)",
                border: "1px solid rgba(48,209,88,0.45)",
                color: "#30D158",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              0 MB EXT VRAM
            </div>
          </div>
        </div>

        {/* Bottom Row: Crisp Key Metrics */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "42px", fontSize: "18px" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 700, color: "#30D158" }}>0 MB</span>
              <span style={{ color: "#A1A1A6" }}>External VRAM</span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 700, color: "#2997FF" }}>&lt; 1 ms</span>
              <span style={{ color: "#A1A1A6" }}>Exact Latency</span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{ fontWeight: 700, color: "#FFFFFF" }}>&lt; 2.5 W</span>
              <span style={{ color: "#A1A1A6" }}>Passive Fanless</span>
            </div>
          </div>

          <div style={{ fontSize: "16px", color: "#86868B" }}>
            PCB · SoM · Hardwired Silicon
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
