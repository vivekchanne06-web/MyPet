import {
  Level,
  type IPet,
  type PetRecommendationInput,
} from "../types/pet.types.ts";
const rank = { [Level.Low]: 0, [Level.Moderate]: 1, [Level.High]: 2 };
const labels = {
  species: "Species",
  size: "Size",
  activityLevel: "Activity",
  maintenanceLevel: "Maintenance",
  sheddingLevel: "Shedding",
  noiseLevel: "Noise",
  climate: "Climate",
  apartmentFriendly: "Apartment suitability",
  beginnerFriendly: "Beginner suitability",
  childFriendly: "Child suitability",
};
type Attributes = Pick<
  IPet,
  Exclude<keyof PetRecommendationInput, "climate"> | "climateSuitability"
>;
export function scorePet<T extends Attributes>(
  pet: T,
  preferences: PetRecommendationInput
) {
  const reasons: string[] = [],
    concerns: string[] = [];
  let earned = 0,
    possible = 0;
  for (const key of Object.keys(labels) as (keyof PetRecommendationInput)[]) {
    const value = preferences[key];
    if (value === undefined) continue;
    let credit: number;
    if (key === "activityLevel")
      credit = 1 - Math.abs(rank[pet[key]] - rank[preferences[key]!]) / 2;
    else if (key === "climate")
      credit = Number(pet.climateSuitability.includes(preferences.climate!));
    else if (
      key === "maintenanceLevel" ||
      key === "sheddingLevel" ||
      key === "noiseLevel"
    )
      credit = Number(rank[pet[key]] <= rank[preferences[key]!]);
    else credit = Number(pet[key] === value);
    if (
      !credit &&
      !["activityLevel", "sheddingLevel", "noiseLevel", "size"].includes(key)
    )
      return null;
    possible++;
    earned += credit;
    const display = typeof value === "boolean" ? (value ? "yes" : "no") : value;
    (credit === 1 ? reasons : concerns).push(
      labels[key] +
        (credit === 1 ? " matches" : " differs from") +
        " your preference (" +
        display +
        ")."
    );
  }
  const compatibilityScore = possible
    ? Math.round((100 * earned) / possible)
    : 0;
  return compatibilityScore >= 65
    ? { pet, compatibilityScore, reasons, concerns }
    : null;
}
