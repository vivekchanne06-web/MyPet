import type { Request, Response } from "express";
import { aiRecommendService } from "../services/aiRecommend.service.ts";
import type { PetRecommendationInput } from "../types/pet.types.ts";

export const aiRecommendController = async (
    req: Request,
    res: Response
) => {
    try {
        const payload: PetRecommendationInput = req.body;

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