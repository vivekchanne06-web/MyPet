import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { fileURLToPath } from "node:url";
let pending: Promise<Client> | undefined;
async function connect() {
  const client = new Client({ name: "myPet", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["--import", "tsx", "src/index.ts"],
    cwd: fileURLToPath(new URL("../../../mcp_server/", import.meta.url)),
    env: {
      PATH: process.env.PATH || "",
      PET_API_URL:
        process.env.PET_API_URL ||
        "http://127.0.0.1:" + (process.env.PORT || 3000),
    },
  });
  client.onclose = () => {
    pending = undefined;
  };
  try {
    await client.connect(transport, { timeout: 5000 });
    return client;
  } catch (error) {
    await transport.close();
    throw error;
  }
}
export function getMcpClient() {
  return (pending ??= connect().catch((error) => {
    pending = undefined;
    throw error;
  }));
}
export async function closeMcpClient() {
  await (await pending?.catch(() => undefined))?.close();
}
