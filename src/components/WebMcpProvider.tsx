"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  APPLICATION_CASES,
  ARCHITECTURE_WORKLOADS,
  BSL01_CALLOUTS,
  ECOSYSTEM_PILLARS,
  HARDWARE_LINEUP,
} from "@/lib/data";

interface WebMcpToolConfig {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContextLike {
  registerTool?: (tool: WebMcpToolConfig) => void;
  unregisterTool?: (name: string) => void;
}

declare global {
  interface Navigator {
    modelContext?: ModelContextLike;
  }
  interface Document {
    modelContext?: ModelContextLike;
  }
  interface Window {
    __NODUS_WEBMCP__?: {
      browserSupported: boolean;
      registeredTools: string[];
      manifestUrl: string;
      mcpEndpoint: string;
    };
  }
}

export function WebMcpProvider() {
  const router = useRouter();

  useEffect(() => {
    const modelContext =
      typeof navigator !== "undefined" && navigator.modelContext
        ? navigator.modelContext
        : typeof document !== "undefined" && document.modelContext
          ? document.modelContext
          : undefined;

    const tools: WebMcpToolConfig[] = [
      {
        name: "get_bsl01_specs",
        description:
          "Get complete Basaltium (BSL-01) hardwired Edge AI silicon specifications, pinout, and applications.",
        inputSchema: {
          type: "object",
          properties: {
            section: {
              type: "string",
              enum: ["all", "parameters", "pinout", "callouts", "applications"],
            },
          },
        },
        execute: async (args = {}) => {
          const flagship = HARDWARE_LINEUP[0];
          const section = typeof args.section === "string" ? args.section : "all";
          if (section === "parameters") return { partNumber: flagship.partNumber, parameters: flagship.parameters };
          if (section === "pinout") return { partNumber: flagship.partNumber, pinoutSummary: flagship.pinoutSummary };
          if (section === "callouts") return { partNumber: flagship.partNumber, callouts: BSL01_CALLOUTS };
          if (section === "applications") return { partNumber: flagship.partNumber, useCases: APPLICATION_CASES };
          return { flagship, dieCallouts: BSL01_CALLOUTS, useCases: APPLICATION_CASES };
        },
      },
      {
        name: "compare_bsl01_architecture",
        description:
          "Compare Basaltium (BSL-01) zero-VRAM silicon with legacy Edge GPUs across vision, anomaly, and motor control workloads.",
        inputSchema: {
          type: "object",
          properties: {
            workload: {
              type: "string",
              enum: ["all", "vision", "anomaly", "control"],
            },
          },
        },
        execute: async (args = {}) => {
          const workload = typeof args.workload === "string" ? args.workload : "all";
          if (workload === "all") return { product: "BSL-01", workloads: ARCHITECTURE_WORKLOADS };
          const found = ARCHITECTURE_WORKLOADS.find((w) => w.id === workload);
          return found ? { product: "BSL-01", workload: found } : { error: "Unknown workload" };
        },
      },
      {
        name: "get_vertical_stack",
        description:
          "Inspect Nodus Labs' five vertically integrated hardware engineering capabilities.",
        inputSchema: {
          type: "object",
          properties: {
            pillar: {
              type: "string",
              enum: ["all", "pcb", "modules", "silicon", "sdk", "systems"],
            },
          },
        },
        execute: async (args = {}) => {
          const pillar = typeof args.pillar === "string" ? args.pillar : "all";
          if (pillar === "all") return { pillars: ECOSYSTEM_PILLARS };
          return ECOSYSTEM_PILLARS.find((p) => p.id === pillar) ?? { error: "Unknown pillar" };
        },
      },
      {
        name: "navigate_nodus_site",
        description:
          "Navigate the user between the executive overview ('/'), the BSL-01 technical deep-dive ('/technical'), compiler lab, or contact section.",
        inputSchema: {
          type: "object",
          properties: {
            destination: {
              type: "string",
              enum: [
                "overview",
                "technical",
                "compiler-lab",
                "architecture",
                "ecosystem",
                "hardware",
                "contact",
              ],
            },
          },
          required: ["destination"],
        },
        execute: async (args = {}) => {
          const dest = String(args.destination ?? "overview");
          const routes: Record<string, string> = {
            overview: "/",
            technical: "/technical",
            "compiler-lab": "/technical#compiler-lab",
            architecture: "/technical#architecture",
            ecosystem: "/technical#ecosystem",
            hardware: "/technical#hardware",
            contact: "/#contact",
          };
          const target = routes[dest] ?? "/";
          router.push(target);
          return { navigated: true, path: target };
        },
      },
      {
        name: "submit_partner_inquiry",
        description:
          "Submit a partner, investor, or engineering inquiry to Nodus Labs via the webhook-backed /api/inquiries endpoint.",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string" },
            organization: { type: "string" },
            email: { type: "string" },
            phone: { type: "string" },
            track: {
              type: "string",
              enum: [
                "BSL-01 Early Access",
                "Investment & Strategic",
                "Custom Hardware & PCB",
              ],
            },
            message: { type: "string" },
          },
          required: ["name", "organization", "track", "message"],
        },
        execute: async (args = {}) => {
          const response = await fetch("/api/inquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...args, source: "webmcp" }),
          });
          return response.json();
        },
      },
    ];

    const browserSupported = Boolean(modelContext?.registerTool);
    const registered: string[] = [];

    if (browserSupported && modelContext?.registerTool) {
      for (const tool of tools) {
        try {
          modelContext.registerTool(tool);
          registered.push(tool.name);
        } catch {
          // Ignore duplicate or unsupported registration in experimental browser flags
        }
      }
    }

    window.__NODUS_WEBMCP__ = {
      browserSupported,
      registeredTools: browserSupported ? registered : tools.map((t) => t.name),
      manifestUrl: "/.well-known/webmcp.json",
      mcpEndpoint: "/api/mcp",
    };

    window.dispatchEvent(new CustomEvent("nodus-webmcp-ready"));

    return () => {
      if (modelContext?.unregisterTool) {
        for (const name of registered) {
          try {
            modelContext.unregisterTool(name);
          } catch {
            // Safe cleanup
          }
        }
      }
    };
  }, [router]);

  return null;
}
