import { NextResponse } from "next/server";
import { NODUS_MCP_TOOLS } from "@/lib/mcp-tools";

export async function GET() {
  return NextResponse.json({
    schema: "https://webmachinelearning.github.io/webmcp/manifest-v1.json",
    name: "Nodus Labs — Basaltium (BSL-01)",
    description:
      "Hardwired Edge AI Silicon (BSL-01) and vertically integrated embedded systems by Nodus Labs. Exposes structured product specs, architecture benchmarks, and partner inquiry webhooks.",
    version: "1.0.0",
    endpoints: {
      mcp: "/api/mcp",
      inquiries: "/api/inquiries",
      inboundWebhook: "/api/webhooks/inbound",
      technicalDocs: "/technical",
    },
    clientApi: {
      imperative: "navigator.modelContext.registerTool",
      declarativeForms: ["submit_nodus_partner_inquiry"],
    },
    tools: NODUS_MCP_TOOLS,
  });
}
