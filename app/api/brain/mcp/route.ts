import { requireAgent } from "@/lib/brain/auth";
import { BrainError, json } from "@/lib/brain/http";
import { handleMcpBody } from "@/lib/brain/mcp";

export const dynamic = "force-dynamic";

/**
 * MCP endpoint for Claude Code and other MCP clients (Streamable HTTP, stateless).
 *   claude mcp add --transport http growmos-brain https://www.growmos.com/api/brain/mcp \
 *     --header "Authorization: Bearer <agent key>"
 */
export async function POST(req: Request) {
  try {
    const agent = await requireAgent(req);
    const text = await req.text();
    if (text.length > 256 * 1024) throw new BrainError(413, "Request body is too large.");

    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
    }

    const reply = await handleMcpBody(agent, body);
    if (reply === null) return new Response(null, { status: 202 });
    return json(reply);
  } catch (err) {
    if (err instanceof BrainError) {
      const headers: Record<string, string> = err.status === 401 ? { "WWW-Authenticate": 'Bearer realm="growmos-brain"' } : {};
      return json({ jsonrpc: "2.0", id: null, error: { code: -32001, message: err.message } }, err.status, headers);
    }
    console.error("[brain mcp]", err);
    return json({ jsonrpc: "2.0", id: null, error: { code: -32603, message: "Internal error" } }, 500);
  }
}

/** No server-initiated stream: this server only answers requests. */
export async function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}

export async function DELETE() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
