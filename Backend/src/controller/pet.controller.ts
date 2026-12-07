import { preferences, manualProfile } from "../services/catalog.ts";
import type { Request, Response } from "express";
import {
  createPetService,
  getAllPetsService,
  getPetByIdService,
  searchPetsService,
  recommendPetsService,
} from "../services/pet.service.ts";
import mongoose from "mongoose";
import { Species, Size, Level, Climate } from "../types/pet.types.ts";
import type { PetSearchQuery } from "../types/pet.types.ts";

export const createPetController = async (req: Request, res: Response) => {
  try {
    if (
      !process.env.PET_ADMIN_KEY ||
      req.get("x-admin-key") !== process.env.PET_ADMIN_KEY
    )
      return res
        .status(403)
        .json({ success: false, message: "Administrative access required" });
    const parsed = manualProfile.safeParse(req.body);
    if (!parsed.success)
      return res
        .status(400)
        .json({ success: false, message: "Invalid pet profile" });
    const result = await createPetService(parsed.data);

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

export const getAllPetsController = async (req: Request, res: Response) => {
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

export const searchPetsController = async (req: Request, res: Response) => {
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

      if (typeof value !== "string" || !(values as string[]).includes(value)) {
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

export const recommendPetsController = async (req: Request, res: Response) => {
  try {
    const parsed = preferences.safeParse(req.body);
    if (!parsed.success)
      return res
        .status(400)
        .json({ success: false, message: "Select valid preferences." });
    const payload = parsed.data;
    const result = await recommendPetsService(payload);

    return res.status(200).json({
      success: true,
      message:
        result.length > 0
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
