import { NextResponse } from "next/server";
import { getBinaryObject } from "@/lib/r2-storage";

export const runtime = "nodejs";

const SAFE_LOGO_FILENAME = /^[a-f0-9-]{36}\.(png|jpg|webp)$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!SAFE_LOGO_FILENAME.test(filename)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const obj = await getBinaryObject(`logos/${filename}`);
    if (!obj) {
      return new NextResponse("Not found", { status: 404 });
    }

    return new NextResponse(new Uint8Array(obj.buffer), {
      status: 200,
      headers: {
        "Content-Type": obj.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cross-Origin-Resource-Policy": "same-origin",
      },
    });
  } catch {
    return new NextResponse("Unable to load asset", { status: 500 });
  }
}
