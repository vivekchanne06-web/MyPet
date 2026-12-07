import petModel from "../models/pet.model.ts";
import { saveProfile } from "./catalog.ts";
import { scorePet } from "./scoring.ts";
import type { PetRecommendationInput } from "../types/pet.types.ts";
import type { PetSearchQuery } from "../types/pet.types.ts";

export const createPetService = async (
  payload: Parameters<typeof saveProfile>[0]
) => {
  return (await saveProfile(payload, "Manual")).pet;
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
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = ["name", "aliases"].map((key) => ({
      [key]: {
        $regex: escapedName,
        $options: "i",
      },
    }));
  }
  return await petModel.find(filter).lean();
};

export async function recommendPetsService(
  preferences: PetRecommendationInput
) {
  const pets = await petModel
    .find(preferences.species ? { species: preferences.species } : {})
    .lean();
  return pets
    .map((pet) => scorePet(pet, preferences))
    .filter((match) => match !== null)
    .sort(
      (a, b) =>
        b.compatibilityScore - a.compatibilityScore ||
        a.pet.name.localeCompare(b.pet.name)
    )
    .slice(0, 5);
}
