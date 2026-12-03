import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import { recommendPets ,getAllPets} from "./tools/recommendPets.tool.ts";

const server = new McpServer({
    name: "MyPet",
    version: "1.0.0",
});


server.registerTool(
    "recommendPets",
    {
        title: "Recommend Pets",
        description: "Recommend pets based on user lifestyle and preferences",
        inputSchema: z.object({
            species: z.enum([
                "Dog",
                "Cat",
                "Bird",
                "Fish",
                "Rabbit",
                "Guinea Pig",
                "Hamster"
            ]).optional(),

            size: z.enum(["Small", "Medium", "Large"]).optional(),
            activityLevel: z.enum(["Low", "Moderate", "High"]),
            maintenanceLevel: z.enum(["Low", "Moderate", "High"]),
            apartmentFriendly: z.boolean(),
            beginnerFriendly: z.boolean(),
            childFriendly: z.boolean(),
            sheddingLevel: z.enum(["Low", "Moderate", "High"]),
            noiseLevel: z.enum(["Low", "Moderate", "High"]),
            climate: z.enum(["Hot", "Moderate", "Cold"]),
        }),
    },
    async (payload) => {
        const result = await recommendPets(payload);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result),
                },
            ],
        };
    }
);

server.registerTool(
    "getAllPets",
    {
        title: "Get All Pets",
        description: "Retrieve all available pets from the MyPet database",
        inputSchema: z.object({}),
    },
    async () => {
        const result = await getAllPets();

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result),
                },
            ],
        };
    }
);

serveStdio(() => server);

console.error("MyPet MCP server is running...");
