import mongoose, { Schema } from "mongoose";
import { Species, Size, Level, Climate } from "../types/pet.types.ts";
import type { IPet } from "../types/pet.types.ts";

const petSchema = new Schema<IPet>(
  {
    slug: { type: String, required: true },
    source: { type: String, enum: ["Manual", "AI"], default: "Manual" },
    isVerified: { type: Boolean, default: false },
    aliases: [String],
    name: {
      type: String,
      required: true,
      trim: true,
    },

    species: {
      type: String,
      enum: Object.values(Species),
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    size: {
      type: String,
      enum: Object.values(Size),
      required: true,
    },

    color: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      default: "",
      trim: true,
    },

    lifeSpan: {
      type: Number,
      required: true,
      min: 1,
    },

    activityLevel: {
      type: String,
      enum: Object.values(Level),
      required: true,
    },

    maintenanceLevel: {
      type: String,
      enum: Object.values(Level),
      required: true,
    },

    apartmentFriendly: {
      type: Boolean,
      required: true,
    },

    beginnerFriendly: {
      type: Boolean,
      required: true,
    },

    childFriendly: {
      type: Boolean,
      required: true,
    },

    sheddingLevel: {
      type: String,
      enum: Object.values(Level),
      required: true,
    },

    noiseLevel: {
      type: String,
      enum: Object.values(Level),
      required: true,
    },

    climateSuitability: {
      type: [String],
      enum: Object.values(Climate),
      required: true,
      validate: {
        validator: (values: Climate[]) => values.length > 0,
        message: "At least one suitable climate is required",
      },
    },
  },
  {
    timestamps: true,
    autoIndex: false,
    versionKey: false,
  }
);

petSchema.index({ species: 1, slug: 1 }, { unique: true });

const petModel = mongoose.model<IPet>("Pet", petSchema);

export default petModel;
