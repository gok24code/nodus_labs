import {
  APPLICATION_CASES,
  ARCHITECTURE_WORKLOADS,
  BSL01_CALLOUTS,
  ECOSYSTEM_PILLARS,
  HARDWARE_LINEUP,
} from "./data";
import {
  VALID_INQUIRY_TRACKS,
  dispatchInquiryWebhook,
  validateInquiryInput,
} from "./webhooks";

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const NODUS_MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "get_bsl01_specs",
    description:
      "Retrieve the complete technical datasheet, pinout map, die callouts, and target applications for the Nodus Labs Basaltium (BSL-01) hardwired Edge AI chip.",
    inputSchema: {
      type: "object",
      properties: {
        section: {
          type: "string",
          enum: ["all", "parameters", "pinout", "callouts", "applications"],
          description:
            "Optional subset of the BSL-01 datasheet to return. Defaults to 'all'.",
        },
      },
    },
  },
  {
    name: "compare_bsl01_architecture",
    description:
      "Compare Nodus Labs Basaltium (BSL-01) hardwired zero-VRAM silicon against legacy Edge GPUs across latency, external VRAM, power envelope, and energy distribution.",
    inputSchema: {
      type: "object",
      properties: {
        workload: {
          type: "string",
          enum: ["all", "vision", "anomaly", "control"],
          description:
            "Benchmark workload profile: 'vision' (Edge Vision), 'anomaly' (10kHz Anomaly), 'control' (Motor Loop), or 'all'.",
        },
      },
    },
  },
  {
    name: "get_vertical_stack",
    description:
      "Inspect Nodus Labs' five vertically integrated hardware engineering capabilities (PCB, Modules & SoM, Silicon & FPGA, Embedded SDK, Integrated Systems).",
    inputSchema: {
      type: "object",
      properties: {
        pillar: {
          type: "string",
          enum: ["all", "pcb", "modules", "silicon", "sdk", "systems"],
          description: "Specific stack pillar ID, or 'all' for the complete vertical stack.",
        },
      },
    },
  },
  {
    name: "submit_partner_inquiry",
    description:
      "Submit a partner, investor, or engineering inquiry to Nodus Labs and dispatch it via the configured webhook pipeline.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Full name of the contact person.",
        },
        organization: {
          type: "string",
          description: "Company, research lab, or investment fund name.",
        },
        email: {
          type: "string",
          description: "Optional work email address for follow-up.",
        },
        phone: {
          type: "string",
          description: "Optional phone or WhatsApp number for fast response.",
        },
        track: {
          type: "string",
          enum: VALID_INQUIRY_TRACKS,
          description: "Engagement track for routing the inquiry.",
        },
        message: {
          type: "string",
          description:
            "Summary of partnership goals, investment interest, or technical scope (min 12 chars).",
        },
      },
      required: ["name", "organization", "track", "message"],
    },
  },
];

export async function executeMcpTool(
  name: string,
  args: Record<string, unknown> = {},
  source: "webmcp" | "mcp_api" = "mcp_api"
): Promise<{ isError?: boolean; data: unknown }> {
  switch (name) {
    case "get_bsl01_specs": {
      const flagship = HARDWARE_LINEUP[0];
      const section = typeof args.section === "string" ? args.section : "all";

      if (section === "parameters") {
        return {
          data: {
            product: flagship.name,
            partNumber: flagship.partNumber,
            revision: flagship.revision,
            parameters: flagship.parameters,
          },
        };
      }
      if (section === "pinout") {
        return {
          data: {
            product: flagship.name,
            partNumber: flagship.partNumber,
            formFactor: flagship.formFactor,
            pinoutSummary: flagship.pinoutSummary,
          },
        };
      }
      if (section === "callouts") {
        return {
          data: {
            product: flagship.name,
            partNumber: flagship.partNumber,
            callouts: BSL01_CALLOUTS,
          },
        };
      }
      if (section === "applications") {
        return {
          data: {
            product: flagship.name,
            partNumber: flagship.partNumber,
            targetApplications: flagship.targetApplications,
            useCases: APPLICATION_CASES,
          },
        };
      }

      return {
        data: {
          flagship,
          dieCallouts: BSL01_CALLOUTS,
          useCases: APPLICATION_CASES,
        },
      };
    }

    case "compare_bsl01_architecture": {
      const workload = typeof args.workload === "string" ? args.workload : "all";
      if (workload === "all") {
        return {
          data: {
            product: "Basaltium (BSL-01)",
            thesis:
              "Eliminates the von Neumann memory wall by fusing quantized weights directly into silicon logic (0 MB external VRAM).",
            workloads: ARCHITECTURE_WORKLOADS.map(({ id, shortLabel, title, legacy, bsl01 }) => ({
              id,
              shortLabel,
              title,
              legacy: {
                vram: legacy.vram,
                power: legacy.power,
                latency: legacy.latency,
                busTraffic: legacy.busTraffic,
                fetchEnergyPct: legacy.fetchEnergyPct,
                computeEnergyPct: legacy.computeEnergyPct,
              },
              bsl01: {
                vram: bsl01.vram,
                power: bsl01.power,
                latency: bsl01.latency,
                busTraffic: bsl01.busTraffic,
                computeEnergyPct: bsl01.computeEnergyPct,
                ioEnergyPct: bsl01.ioEnergyPct,
              },
            })),
          },
        };
      }

      const matched = ARCHITECTURE_WORKLOADS.find((w) => w.id === workload);
      if (!matched) {
        return {
          isError: true,
          data: { error: `Unknown workload '${workload}'. Use vision, anomaly, control, or all.` },
        };
      }

      return {
        data: {
          product: "Basaltium (BSL-01)",
          workload: {
            id: matched.id,
            title: matched.title,
            legacy: {
              vram: matched.legacy.vram,
              power: matched.legacy.power,
              latency: matched.legacy.latency,
              busTraffic: matched.legacy.busTraffic,
              fetchEnergyPct: matched.legacy.fetchEnergyPct,
              computeEnergyPct: matched.legacy.computeEnergyPct,
            },
            bsl01: {
              vram: matched.bsl01.vram,
              power: matched.bsl01.power,
              latency: matched.bsl01.latency,
              busTraffic: matched.bsl01.busTraffic,
              computeEnergyPct: matched.bsl01.computeEnergyPct,
              ioEnergyPct: matched.bsl01.ioEnergyPct,
            },
          },
        },
      };
    }

    case "get_vertical_stack": {
      const pillar = typeof args.pillar === "string" ? args.pillar : "all";
      if (pillar === "all") {
        return {
          data: {
            company: "Nodus Labs",
            pillars: ECOSYSTEM_PILLARS,
          },
        };
      }

      const matched = ECOSYSTEM_PILLARS.find((p) => p.id === pillar);
      if (!matched) {
        return {
          isError: true,
          data: {
            error: `Unknown pillar '${pillar}'. Use pcb, modules, silicon, sdk, systems, or all.`,
          },
        };
      }
      return { data: matched };
    }

    case "submit_partner_inquiry": {
      const validation = validateInquiryInput({ ...args, source });
      if (!validation.valid || !validation.data) {
        return {
          isError: true,
          data: { error: "Validation failed", details: validation.errors },
        };
      }

      const receipt = await dispatchInquiryWebhook(validation.data);
      return { data: receipt };
    }

    default:
      return {
        isError: true,
        data: { error: `Unknown MCP tool: '${name}'` },
      };
  }
}
