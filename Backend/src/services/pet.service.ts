import petModel from "../models/pet.model.ts";
import type { IPet } from "../types/pet.types.ts";
import { Level } from "../types/pet.types.ts";
import type { PetRecommendationInput } from "../types/pet.types.ts";
import type { PetSearchQuery} from "../types/pet.types.ts";

export const createPetService = async (payload: Partial<IPet>) => {
    return await petModel.create(payload);
};

export const getAllPetsService = async () => {
    return await petModel.find().lean();
};

export const getPetByIdService = async (id: string) => {
    return await petModel.findById(id).lean();
};

export const searchPetsService = async (query: PetSearchQuery) => {
    const { name, ...filters } = query;

    const filter: Record<string, unknown> = { ...filters };
    if (name) {
        const escapedName = name.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );
        filter.name = {
            $regex: escapedName,
            $options: "i",
        };
    }
    return await petModel.find(filter).lean();
};

export const recommendPetsService = async (
    payload: PetRecommendationInput
) => {
    const levelRank: Record<Level, number> = {
        [Level.Low]: 1,
        [Level.Moderate]: 2,
        [Level.High]: 3,
    };

    const weights = {
        activity: 30,
        maintenance: 30,
        shedding: 15,
        noise: 15,
        size: 10,
    };

    const filter: Record<string, unknown> = {};

    // 1. Mandatory filters

    if (payload.species) {
        filter.species = payload.species;
    }

    if (payload.apartmentFriendly) {
        filter.apartmentFriendly = true;
    }

    if (payload.beginnerFriendly) {
        filter.beginnerFriendly = true;
    }

    if (payload.childFriendly) {
        filter.childFriendly = true;
    }

    filter.climateSuitability = payload.climate;

    // Exclude pets that exceed maintenance capacity

    const allowedMaintenanceLevels = Object.values(Level).filter(
        (level) =>
            levelRank[level] <=
            levelRank[payload.maintenanceLevel]
    );

    filter.maintenanceLevel = {
        $in: allowedMaintenanceLevels,
    };

    const pets = await petModel.find(filter).lean();

    // 2. Calculate compatibility

    const recommendations = pets.map((pet) => {
        let score = 0;
        let maxScore = 0;

        const reasons: string[] = [];
        const concerns: string[] = [];

        // Activity level

        maxScore += weights.activity;

        const activityDifference = Math.abs(
            levelRank[pet.activityLevel] -
            levelRank[payload.activityLevel]
        );

        const activityScore =
            weights.activity * (1 - activityDifference / 2);

        score += activityScore;

        if (activityDifference === 0) {
            reasons.push("Perfect activity level match");
        } else {
            concerns.push("Activity level differs from your preference");
        }

        // Maintenance level

        maxScore += weights.maintenance;
        score += weights.maintenance;

        reasons.push("Within your maintenance capacity");

        // Shedding tolerance

        maxScore += weights.shedding;

        if (
            levelRank[pet.sheddingLevel] <=
            levelRank[payload.sheddingLevel]
        ) {
            score += weights.shedding;
            reasons.push("Within your shedding tolerance");
        } else {
            concerns.push("May shed more than you prefer");
        }

        // Noise tolerance

        maxScore += weights.noise;

        if (
            levelRank[pet.noiseLevel] <=
            levelRank[payload.noiseLevel]
        ) {
            score += weights.noise;
            reasons.push("Within your noise tolerance");
        } else {
            concerns.push("May be noisier than you prefer");
        }

        // Size preference

        if (payload.size) {
            maxScore += weights.size;

            if (pet.size === payload.size) {
                score += weights.size;
                reasons.push("Matches your preferred pet size");
            } else {
                concerns.push("Does not match your preferred size");
            }
        }

        // Normalize compatibility score

        const compatibilityScore = Math.round(
            (score / maxScore) * 100
        );

        return {
            pet,
            compatibilityScore,
            reasons,
            concerns,
        };
    });

    // 3. Filter, rank and return

    return recommendations
        .filter((item) => item.compatibilityScore >= 65)
        .sort(
            (a, b) =>
                b.compatibilityScore - a.compatibilityScore
        )
        .slice(0, 5);
};