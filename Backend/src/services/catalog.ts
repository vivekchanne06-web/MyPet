import { z } from "zod";
import { Species, Size, Climate, Level } from "../types/pet.types.ts";
import Pet from "../models/pet.model.ts";

const level = z.enum(Level);
const traits = {
  species: z.enum(Species),
  size: z.enum(Size),
  activityLevel: level,
  maintenanceLevel: level,
  sheddingLevel: level,
  noiseLevel: level,
  apartmentFriendly: z.boolean(),
  beginnerFriendly: z.boolean(),
  childFriendly: z.boolean(),
};
export const preferences = z
  .strictObject({ ...traits, climate: z.enum(Climate) })
  .partial()
  .refine(
    (value) => Object.values(value).some((v) => v !== undefined),
    "Choose at least one preference"
  );
export const profile = z.strictObject({
  ...traits,
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(8).max(650),
  color: z.string().trim().min(1).max(100),
  lifeSpan: z.number().int().min(1).max(150),
  climateSuitability: z.array(z.enum(Climate)).min(1).max(3),
});
export const manualProfile = profile.extend({
  image: z.url({ protocol: /^https?$/ }).optional(),
});
export function slugFor(name: string, species: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "");
  return species === "Bird" &&
    ["budgie", "budgerigar", "common-parakeet"].includes(slug)
    ? "budgerigar"
    : slug;
}

export async function saveProfile(
  data: z.infer<typeof manualProfile>,
  source: "Manual" | "AI"
) {
  const slug = slugFor(data.name, data.species);
  if (!slug) throw new Error("Missing canonical name");
  const key = { species: data.species, slug };
  try {
    const result = await Pet.findOneAndUpdate(
      key,
      {
        $setOnInsert: {
          ...data,
          ...key,
          source,
          isVerified: false,
          aliases: slug === "budgerigar" ? ["Budgie", "Budgerigar"] : [],
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        includeResultMetadata: true,
      }
    );
    return { pet: result.value!, inserted: !!result.lastErrorObject?.upserted };
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    return { pet: await Pet.findOne(key).orFail(), inserted: false };
  }
}

// Preflight the full catalog before writing any slugs. Conflicts require human review.
export async function prepareCatalog() {
  const rows = await Pet.find().select("name species slug").lean();
  const keys = new Map<string, string>();
  const changes = [];
  for (const row of rows) {
    const slug = slugFor(row.name, row.species);
    const key = row.species + "/" + slug;
    if (!slug || keys.has(key))
      throw new Error(
        "Review catalog identity: " +
          key +
          " (" +
          [keys.get(key), row._id].filter(Boolean).join(", ") +
          ")"
      );
    keys.set(key, String(row._id));
    if (slug !== row.slug)
      changes.push({
        updateOne: {
          filter: { _id: row._id, name: row.name, species: row.species },
          update: { $set: { slug } },
        },
      });
  }
  if (changes.length) await Pet.bulkWrite(changes);
  await Pet.createIndexes();
}
