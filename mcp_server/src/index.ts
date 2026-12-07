import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import { query, recommendPets } from "./tools/recommendPets.tool.ts";
const server = new McpServer({ name: "myPet", version: "1.0.0" });
const level = z.enum(["Low", "Moderate", "High"]);
const climate = z.enum(["Hot", "Moderate", "Cold"]);
const fields = z
  .strictObject({
    species: z.enum([
      "Dog",
      "Cat",
      "Bird",
      "Fish",
      "Rabbit",
      "Guinea Pig",
      "Hamster",
    ]),
    size: z.enum(["Small", "Medium", "Large"]),
    activityLevel: level,
    maintenanceLevel: level,
    apartmentFriendly: z.boolean(),
    beginnerFriendly: z.boolean(),
    childFriendly: z.boolean(),
    sheddingLevel: level,
    noiseLevel: level,
  })
  .partial();
async function reply(request: Promise<object>) {
  try {
    const data = await request;
    return {
      structuredContent: { ...data },
      content: [{ type: "text" as const, text: JSON.stringify(data) }],
    };
  } catch {
    return {
      isError: true,
      content: [{ type: "text" as const, text: "Pet API request failed." }],
    };
  }
}
server.registerTool(
  "recommendPets",
  { inputSchema: fields.extend({ climate: climate.optional() }) },
  (input) => reply(recommendPets(input))
);
server.registerTool("getAllPets", { inputSchema: z.object({}) }, () =>
  reply(query("/"))
);
server.registerTool(
  "getPetById",
  { inputSchema: z.object({ id: z.string().regex(/^[0-9a-f]{24}$/i) }) },
  ({ id }) => reply(query("/" + id))
);
server.registerTool(
  "searchPets",
  {
    inputSchema: fields.extend({
      name: z.string().max(100).optional(),
      color: z.string().max(100).optional(),
      climateSuitability: climate.optional(),
    }),
  },
  (input) => reply(query("/search", input))
);
serveStdio(() => server);
