import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
  timeout: 45000,
});
export const species = [
  "Dog",
  "Cat",
  "Bird",
  "Fish",
  "Rabbit",
  "Guinea Pig",
  "Hamster",
];
const levels = ["Low", "Moderate", "High"];
export const fields = {
  species: ["Species", species],
  size: ["Size", ["Small", "Medium", "Large"]],
  activityLevel: ["Activity level", levels],
  maintenanceLevel: ["Maintenance", levels],
  sheddingLevel: ["Shedding tolerance", levels],
  noiseLevel: ["Noise tolerance", levels],
  climate: ["Climate", ["Hot", "Moderate", "Cold"]],
  apartmentFriendly: ["Apartment friendly", ["Yes", "No"]],
  beginnerFriendly: ["Beginner friendly", ["Yes", "No"]],
  childFriendly: ["Child friendly", ["Yes", "No"]],
} as const;
export type Key = keyof typeof fields;
export type Preferences = Partial<Record<Key, string | boolean>>;
export type Pet = Record<
  Exclude<
    Key,
    "climate" | "apartmentFriendly" | "beginnerFriendly" | "childFriendly"
  >,
  string
> & {
  _id: string;
  name: string;
  description: string;
  color: string;
  lifeSpan: number;
  image?: string;
  climateSuitability: string[];
  apartmentFriendly: boolean;
  beginnerFriendly: boolean;
  childFriendly: boolean;
  source?: string;
  isVerified?: boolean;
};
export type Match = {
  pet: Pet;
  compatibilityScore: number;
  reasons: string[];
  concerns: string[];
  aiExplanation: string;
  advantages: string[];
  challenges: string[];
  explanationSource: string;
  isNewlyDiscovered: boolean;
};
export type Analysis = {
  recommendations: Match[];
  summary: string;
  finalAdvice: string;
};
export const photos: Record<string, number> = {
  Dog: 27908929,
  Cat: 40468454,
  Bird: 34595529,
  Rabbit: 20049448,
  Hamster: 37692732,
  "Guinea Pig": 15002727,
  Fish: 5445573,
};
export const photo = (species: string, width = 700) =>
  "https://images.pexels.com/photos/" +
  photos[species] +
  "/pexels-photo-" +
  photos[species] +
  ".jpeg?auto=compress&cs=tinysrgb&w=" +
  width;
export async function listPets(signal: AbortSignal) {
  const response = await api.get<{ data: Pet[] }>("/api/pets", { signal });
  return response.data.data;
}
export async function recommend(input: Preferences) {
  const response = await api.post<{ data: Analysis }>(
    "/api/aiRecommend/recommendByAi",
    input
  );
  return response.data.data;
}
