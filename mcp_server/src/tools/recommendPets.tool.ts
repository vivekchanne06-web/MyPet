import axios from "axios";
import { z } from "zod";
const api = axios.create({
  baseURL: (process.env.PET_API_URL || "http://127.0.0.1:3000") + "/api/pets",
  timeout: 4500,
});
const pet = z
  .object({ _id: z.string(), name: z.string(), species: z.string() })
  .passthrough();
const matches = z.array(
  z.object({
    pet,
    compatibilityScore: z.number().min(0).max(100),
    reasons: z.array(z.string()),
    concerns: z.array(z.string()),
  })
);
export async function query(path: string, params?: object) {
  const { data } = await api.get(path, { params });
  return z
    .object({
      success: z.literal(true),
      data: path.startsWith("/search") || path === "/" ? z.array(pet) : pet,
    })
    .parse(data);
}
export async function recommendPets(input: object) {
  const { data } = await api.post("/recommend", input);
  return z.object({ success: z.literal(true), data: matches }).parse(data);
}
