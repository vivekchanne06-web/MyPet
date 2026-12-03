import type { Request, Response } from "express";
import { generateAiResponse } from "../services/gorq.service.ts";

export const askAiController = async (req: Request, res: Response) => {
    try {
        const prompt = req.body?.prompt;

        if (typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                message: "A valid prompt is required",
            });
        }

        const result = await generateAiResponse(prompt.trim());

        return res.status(200).json({
            success: true,
            message: "AI response generated successfully",
            data: result,
        });

    } catch (error) {
        console.error("AI generation error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate AI response",
        });
    }
};