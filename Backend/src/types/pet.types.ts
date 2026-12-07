import type { Document } from "mongoose";

export enum Species {
  Dog = "Dog",
  Cat = "Cat",
  Bird = "Bird",
  Fish = "Fish",
  Rabbit = "Rabbit",
  GuineaPig = "Guinea Pig",
  Hamster = "Hamster",
}

export enum Size {
  Small = "Small",
  Medium = "Medium",
  Large = "Large",
}

export enum Level {
  Low = "Low",
  Moderate = "Moderate",
  High = "High",
}

export enum Climate {
  Hot = "Hot",
  Moderate = "Moderate",
  Cold = "Cold",
}

export interface IPet extends Document {
  slug: string;
  source: "AI" | "Manual";
  isVerified: boolean;
  aliases?: string[];
  name: string;
  species: Species;
  description: string;
  size: Size;
  color: string;
  image: string;
  lifeSpan: number;
  activityLevel: Level;
  maintenanceLevel: Level;
  apartmentFriendly: boolean;
  beginnerFriendly: boolean;
  childFriendly: boolean;
  sheddingLevel: Level;
  noiseLevel: Level;
  climateSuitability: Climate[];
}

export interface PetSearchQuery {
  name?: string;
  species?: Species;
  size?: Size;
  color?: string;
  activityLevel?: Level;
  maintenanceLevel?: Level;
  apartmentFriendly?: boolean;
  beginnerFriendly?: boolean;
  childFriendly?: boolean;
  sheddingLevel?: Level;
  noiseLevel?: Level;
  climateSuitability?: Climate;
}

export interface PetRecommendationInput {
  species?: Species | undefined;
  size?: Size | undefined;
  activityLevel?: Level | undefined;
  maintenanceLevel?: Level | undefined;
  apartmentFriendly?: boolean | undefined;
  beginnerFriendly?: boolean | undefined;
  childFriendly?: boolean | undefined;
  sheddingLevel?: Level | undefined;
  noiseLevel?: Level | undefined;
  climate?: Climate | undefined;
}
