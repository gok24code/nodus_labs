import { NextResponse } from "next/server";
import { NODUS_MCP_TOOLS, executeMcpTool } from "@/lib/mcp-tools";

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

const SERVER_INFO = {
  name: "nodus-labs-webmcp",
  version: "1.0.0",
  product: "Basaltium (BSL-01)",
};

export async function GET() {
  return NextResponse.json({
    protocol: "MCP JSON-RPC 2.0 / WebMCP",
    server: SERVER_INFO,
    discovery: "/.well-known/webmcp.json",
    methods: ["initialize", "ping", "tools/list", "tools/call"],
    tools: NODUS_MCP_TOOLS,
  });
}

export async function POST(request: Request) {
  let payload: JsonRpcRequest;
  try {
    payload = (await request.json()) as JsonRpcRequest;
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: invalid JSON" },
      },
      { status: 400 }
    );
  }

  const id = payload.id ?? null;
  const method = payload.method ?? "";
  const params = payload.params ?? {};

  if (method === "initialize") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
      },
    });
  }

  if (method === "ping") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: { ok: true, timestamp: new Date().toISOString() },
    });
  }

  if (method === "tools/list") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        tools: NODUS_MCP_TOOLS,
      },
    });
  }

  if (method === "tools/call") {
    const toolName = typeof params.name === "string" ? params.name : "";
    const toolArgs =
      params.arguments && typeof params.arguments === "object"
        ? (params.arguments as Record<string, unknown>)
        : {};

    if (!toolName) {
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Missing required param: name" },
        },
        { status: 400 }
      );
    }

    const result = await executeMcpTool(toolName, toolArgs, "mcp_api");
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        isError: Boolean(result.isError),
        content: [
          {
            type: "text",
            text: JSON.stringify(result.data, null, 2),
          },
        ],
        structuredContent: result.data,
      },
    });
  }

  return NextResponse.json(
    {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    },
    { status: 404 }
  );
}
