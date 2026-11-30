import { NextRequest, NextResponse } from "next/server";
import { generateBasaltiumDatasheetPdf } from "@/lib/datasheet-pdf";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const shouldDownload = request.nextUrl.searchParams.get("download") === "1";
  const pdfBuffer = generateBasaltiumDatasheetPdf("BSL-01");
  const filename = "Nodus-Labs-Basaltium-BSL-01-Datasheet.pdf";

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${shouldDownload ? "attachment" : "inline"}; filename="${filename}"`,
      "Content-Length": String(pdfBuffer.length),
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
