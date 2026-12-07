import { preferences } from "../services/catalog.ts";
import type { Request, Response } from "express";
import { aiRecommendService } from "../services/aiRecommend.service.ts";

export const aiRecommendController = async (req: Request, res: Response) => {
  try {
    const parsed = preferences.safeParse(req.body);
    if (!parsed.success)
      return res
        .status(400)
        .json({ success: false, message: "Select valid preferences." });
    const payload = parsed.data;

    const result = await aiRecommendService(payload);

    return res.status(200).json({
      success: true,
      message: "AI recommendations generated successfully",
      data: result,
    });
  } catch (error) {
    console.error("AI recommendation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI recommendations",
    });
  }
};
