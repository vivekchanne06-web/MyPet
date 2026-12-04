import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import path from "node:path";

let client: Client | undefined;

export const getMcpClient = async () => {

    if (client) {
        return client;
    }

    const transport = new StdioClientTransport({
        command: "npx",
        args: ["tsx", "src/index.ts"],
        cwd: path.resolve(process.cwd(), "../mcp_server"),
    });

    const mcpClient = new Client({
        name: "MyPet",
        version: "1.0.0",
    });

    await mcpClient.connect(transport);

    client = mcpClient;

    return client;
};