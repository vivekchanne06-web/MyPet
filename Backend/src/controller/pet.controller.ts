import type { Request, Response } from "express";
import { createPetService,getAllPetsService,getPetByIdService,searchPetsService,recommendPetsService} from "../services/pet.service.ts";
import mongoose from "mongoose";
import { Species, Size, Level, Climate } from "../types/pet.types.ts";
import type { PetSearchQuery,PetRecommendationInput } from "../types/pet.types.ts";

export const createPetController = async (req: Request, res: Response) => {
    try {
        const result = await createPetService(req.body);

        return res.status(201).json({
            success: true,
            message: "Pet created successfully",
            data: result,
        });
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            return res.status(400).json({
                success: false,
                message: "Invalid pet data",
                error: error.message,
            });
        }
        console.error("Error creating pet:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const getAllPetsController = async (
    req: Request,
    res: Response
) => {
    try {
        const result = await getAllPetsService();

        return res.status(200).json({
            success: true,
            message: "Pets fetched successfully",
            count: result.length,
            data: result,
        });

    } catch (error) {
        console.error("Error fetching pets:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch pets",
        });
    }
};

export const getPetByIdController = async (
    req: Request<{ id: string }>,
    res: Response
) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pet ID",
            });
        }

        const result = await getPetByIdService(id);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Pet not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Pet fetched successfully",
            data: result,
        });

    } catch (error) {
        console.error("Error fetching pet:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch pet",
        });
    }
};

export const searchPetsController = async (
    req: Request,
    res: Response
) => {
    try {
        const query: PetSearchQuery = {};

        const enumFilters = {
            species: Object.values(Species),
            size: Object.values(Size),
            activityLevel: Object.values(Level),
            maintenanceLevel: Object.values(Level),
            sheddingLevel: Object.values(Level),
            noiseLevel: Object.values(Level),
            climateSuitability: Object.values(Climate),
        };

        for (const [key, values] of Object.entries(enumFilters)) {
            const value = req.query[key];

            if (value === undefined) continue;

            if (
                typeof value !== "string" ||
                !(values as string[]).includes(value)
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid ${key}`,
                });
            }

            Object.assign(query, { [key]: value });
        }

        const booleanFilters = [
            "apartmentFriendly",
            "beginnerFriendly",
            "childFriendly",
        ] as const;

        for (const key of booleanFilters) {
            const value = req.query[key];

            if (value === undefined) continue;

            if (value !== "true" && value !== "false") {
                return res.status(400).json({
                    success: false,
                    message: `Invalid ${key}`,
                });
            }

            query[key] = value === "true";
        }

        if (typeof req.query.name === "string") {
            query.name = req.query.name.trim();
        }

        if (typeof req.query.color === "string") {
            query.color = req.query.color.trim();
        }

        const result = await searchPetsService(query);

        return res.status(200).json({
            success: true,
            message: "Pets fetched successfully",
            count: result.length,
            data: result,
        });

    } catch (error) {
        console.error("Error searching pets:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to search pets",
        });
    }
};

export const recommendPetsController = async (
    req: Request,
    res: Response
) => {
    try {
        const payload: PetRecommendationInput = req.body;

        if (!payload || typeof payload !== "object") {
            return res.status(400).json({
                success: false,
                message: "Recommendation preferences are required",
            });
        }

        const levels = Object.values(Level);

        if (
            !levels.includes(payload.activityLevel) ||
            !levels.includes(payload.maintenanceLevel) ||
            !levels.includes(payload.sheddingLevel) ||
            !levels.includes(payload.noiseLevel) ||
            !Object.values(Climate).includes(payload.climate) ||
            typeof payload.apartmentFriendly !== "boolean" ||
            typeof payload.beginnerFriendly !== "boolean" ||
            typeof payload.childFriendly !== "boolean" ||
            (
                payload.species !== undefined &&
                !Object.values(Species).includes(payload.species)
            ) ||
            (
                payload.size !== undefined &&
                !Object.values(Size).includes(payload.size)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid recommendation preferences",
            });
        }

        const result = await recommendPetsService(payload);

        return res.status(200).json({
            success: true,
            message: result.length > 0
                ? "Pets recommended successfully"
                : "No suitable pets found",
            count: result.length,
            data: result,
        });

    } catch (error) {
        console.error("Error recommending pets:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to recommend pets",
        });
    }
};