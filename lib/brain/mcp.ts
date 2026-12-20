/**
 * A minimal, stateless MCP server (Streamable HTTP transport, JSON responses
 * only) so Claude Code and other MCP clients can use the Brain as tools.
 *
 * Every request is a JSON-RPC message POSTed with the agent's Bearer key.
 * No sessions and no server-sent events are needed for request/response tools,
 * which suits Vercel's short-lived functions.
 */
import type { Agent } from "./auth";
import { BrainError } from "./http";
import {
  LIMITS, agentDecisions, getDoc, listDocs, proposeChange, reportGap, searchDocs, updateDecision,
} from "./store";

const SUPPORTED_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

const INSTRUCTIONS = `GrowMos Brain: the company's shared knowledge base.
Search it before answering questions about GrowMos (services, offers, prices, customers, decisions).
Never invent company facts. If something is missing, call report_gap.
To change knowledge, call propose_change with the full new document; a person approves it before it goes live.`;

type JsonRpcMessage = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };
type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

const TOOLS = [
  {
    name: "search_knowledge",
    description: "Search the GrowMos knowledge base. Returns matching documents with a short snippet. Read a document with read_doc for the full text.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What to look for, in plain words." },
        limit: { type: "integer", minimum: 1, maximum: 20, description: "Max results (default 8)." },
      },
      required: ["query"],
    },
  },
  {
    name: "read_doc",
    description: "Read one knowledge document in full, with its current version number.",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string", description: 'Document path, e.g. "services/gtm-engineering.md".' } },
      required: ["path"],
    },
  },
  {
    name: "list_docs",
    description: "List knowledge documents, optionally only those under a folder.",
    inputSchema: {
      type: "object",
      properties: { prefix: { type: "string", description: 'Folder prefix, e.g. "services/". Empty for all.' } },
    },
  },
  {
    name: "propose_change",
    description: "Suggest creating or replacing a document. Send the FULL new markdown, not a diff. It waits for a person's approval before it goes live.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: 'Document path, e.g. "faq/refunds.md".' },
        title: { type: "string", description: "Document title." },
        content: { type: "string", description: "The complete new markdown content." },
        reason: { type: "string", description: "Why this change is needed, and where the information comes from." },
        base_version: { type: "integer", description: "The version you read with read_doc, or 0 for a new document." },
      },
      required: ["path", "title", "content", "reason"],
    },
  },
  {
    name: "report_gap",
    description: "Report a question the knowledge base could not answer, so a person can add the answer.",
    inputSchema: {
      type: "object",
      properties: {
        question: { type: "string", description: "The question as it was asked." },
        context: { type: "string", description: "Where it came up (e.g. a lead's reply), without personal data." },
      },
      required: ["question"],
    },
  },
  {
    name: "my_decisions",
    description: "List open decisions (instructions from GrowMos management) for this agent.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "update_decision",
    description: "Mark a decision as acknowledged or done, with a short result.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "integer" },
        status: { type: "string", enum: ["acked", "done"] },
        result: { type: "string", description: "What was done." },
      },
      required: ["id", "status"],
    },
  },
];

function text(value: unknown): ToolResult {
  return { content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}

function arg(args: Record<string, unknown>, name: string, max: number, required = true): string {
  const v = args[name];
  if (v === undefined || v === null || v === "") {
    if (required) throw new BrainError(400, `"${name}" is required.`);
    return "";
  }
  if (typeof v !== "string") throw new BrainError(400, `"${name}" must be a string.`);
  if (v.length > max) throw new BrainError(400, `"${name}" is too long (max ${max} characters).`);
  return v.trim();
}

async function callTool(agent: Agent, name: string, args: Record<string, unknown>): Promise<ToolResult> {
  switch (name) {
    case "search_knowledge": {
      const limit = Math.min(Math.max(Number(args.limit) || 8, 1), 20);
      const results = await searchDocs(arg(args, "query", 300), limit);
      return text(results.length ? results : "No matching documents. If the answer should exist, call report_gap.");
    }
    case "read_doc": {
      const doc = await getDoc(arg(args, "path", 200));
      if (!doc) return { ...text("No document at that path. Use list_docs or search_knowledge."), isError: true };
      return text(`path: ${doc.path}\nversion: ${doc.version}\nupdated: ${doc.updated_at} by ${doc.updated_by}\n\n${doc.content}`);
    }
    case "list_docs":
      return text(await listDocs(arg(args, "prefix", 200, false)));
    case "propose_change": {
      const base = args.base_version;
      const result = await proposeChange(agent.id, {
        path: arg(args, "path", 200),
        title: arg(args, "title", LIMITS.title),
        content: arg(args, "content", LIMITS.content),
        reason: arg(args, "reason", LIMITS.reason),
        base_version: Number.isInteger(base) ? (base as number) : null,
      });
      return text({ ...result, note: "Waiting for approval. It goes live only after a person approves it." });
    }
    case "report_gap":
      return text(await reportGap(agent.id, arg(args, "question", LIMITS.question), arg(args, "context", LIMITS.reason, false)));
    case "my_decisions":
      return text(await agentDecisions(agent.id));
    case "update_decision": {
      const id = Number(args.id);
      if (!Number.isInteger(id)) throw new BrainError(400, `"id" must be a whole number.`);
      return text(await updateDecision(id, agent.id, arg(args, "status", 20), arg(args, "result", LIMITS.result, false)));
    }
    default:
      throw new RpcError(-32602, `Unknown tool: ${name}`);
  }
}

class RpcError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}

/** Handles one JSON-RPC message. Returns null for notifications (no reply). */
async function handleMessage(agent: Agent, msg: JsonRpcMessage) {
  const isRequest = msg.id !== undefined && msg.id !== null;
  if (!isRequest) return null; // notifications/initialized, cancellations, etc.

  const reply = (result: unknown) => ({ jsonrpc: "2.0", id: msg.id, result });
  const fail = (code: number, message: string) => ({ jsonrpc: "2.0", id: msg.id, error: { code, message } });

  try {
    switch (msg.method) {
      case "initialize": {
        const requested = String(msg.params?.protocolVersion ?? "");
        return reply({
          protocolVersion: SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: "growmos-brain", version: "1.0.0" },
          instructions: INSTRUCTIONS,
        });
      }
      case "ping":
        return reply({});
      case "tools/list":
        return reply({ tools: TOOLS });
      case "tools/call": {
        const name = String(msg.params?.name ?? "");
        const args = (msg.params?.arguments ?? {}) as Record<string, unknown>;
        try {
          return reply(await callTool(agent, name, args));
        } catch (err) {
          // Input and conflict errors go back to the model as a tool error it can act on.
          if (err instanceof BrainError) return reply({ ...text(err.message), isError: true });
          throw err;
        }
      }
      default:
        return fail(-32601, `Method not found: ${msg.method}`);
    }
  } catch (err) {
    if (err instanceof RpcError) return fail(err.code, err.message);
    console.error("[brain mcp]", err);
    return fail(-32603, "Internal error");
  }
}

/** Handles a POSTed body: one message or a batch. Returns null when nothing needs a reply. */
export async function handleMcpBody(agent: Agent, body: unknown) {
  if (Array.isArray(body)) {
    const replies = [];
    for (const msg of body) {
      const r = await handleMessage(agent, msg as JsonRpcMessage);
      if (r) replies.push(r);
    }
    return replies.length ? replies : null;
  }
  if (!body || typeof body !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } };
  }
  return handleMessage(agent, body as JsonRpcMessage);
}
