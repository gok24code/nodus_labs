import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(140deg, #2B2C32 0%, #17181D 52%, #0C0D10 100%)",
          borderRadius: "40px",
        }}
      >
        <svg
          width="136"
          height="136"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16 48V16L24.5 24.5"
            stroke="#F5F5F7"
            strokeWidth="5.2"
            strokeLinecap="butt"
            strokeLinejoin="miter"
          />
          <path
            d="M48 16V48L39.5 39.5"
            stroke="#F5F5F7"
            strokeWidth="5.2"
            strokeLinecap="butt"
            strokeLinejoin="miter"
          />
          <path
            d="M32 25.3V38.7M26.2 28.65L37.8 35.35M26.2 35.35L37.8 28.65"
            stroke="#C9B49A"
            strokeWidth="3.0"
            strokeLinecap="butt"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
