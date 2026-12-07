import type { Request, Response } from "express";
import { z } from "zod";
import { preferences, profile } from "../services/catalog.ts";
import { getMcpClient } from "../services/mcp.service.ts";
import { recommendPetsService } from "../services/pet.service.ts";
const response = z.object({
  success: z.literal(true),
  data: z
    .array(
      z.object({
        pet: profile.extend({ _id: z.string() }).passthrough(),
        compatibilityScore: z.number().min(0).max(100),
        reasons: z.array(z.string()),
        concerns: z.array(z.string()),
      })
    )
    .max(5),
});
export async function testMcpController(req: Request, res: Response) {
  const input = preferences.safeParse(req.body);
  if (!input.success)
    return res
      .status(400)
      .json({ success: false, message: "Select valid preferences." });
  try {
    const client = await getMcpClient();
    const result = await client.callTool(
      { name: "recommendPets", arguments: input.data },
      { timeout: 6000 }
    );
    const item = result.content[0];
    if (result.isError || item?.type !== "text")
      throw new Error("Invalid MCP result");
    return res.json({ ...response.parse(JSON.parse(item.text)), via: "mcp" });
  } catch {
    return res.json({
      success: true,
      data: await recommendPetsService(input.data),
      via: "direct",
    });
  }
}
