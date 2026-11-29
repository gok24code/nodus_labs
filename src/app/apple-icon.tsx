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
            d="M16 48V16L25.5 25.5"
            stroke="#F5F5F7"
            strokeWidth="5.2"
            strokeLinecap="butt"
            strokeLinejoin="miter"
          />
          <path
            d="M48 16V48L38.5 38.5"
            stroke="#F5F5F7"
            strokeWidth="5.2"
            strokeLinecap="butt"
            strokeLinejoin="miter"
          />
          <circle cx="32" cy="32" r="4.8" fill="#C9B49A" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
