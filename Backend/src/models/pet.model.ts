import mongoose, { Schema } from "mongoose";
import { Species, Size, Level, Climate } from "../types/pet.types.ts";
import type { IPet } from "../types/pet.types.ts";

const petSchema = new Schema<IPet>(
    {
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
            required: true,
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
        versionKey: false,
    }
);

const petModel = mongoose.model<IPet>("Pet", petSchema);

export default petModel;