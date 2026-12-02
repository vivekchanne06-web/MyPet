import express from "express";
import { createPetController,getAllPetsController,getPetByIdController,searchPetsController,recommendPetsController } from "../controller/pet.controller.ts";

const router = express.Router();

// Add a new pet
router.post("/create",createPetController);

// Get AI-recommended pets
router.post("/recommend",recommendPetsController);

// Search and filter pets
router.get("/search",searchPetsController);

// Get all pets
router.get("/",getAllPetsController);

// Get a specific pet
router.get("/:id", getPetByIdController);

export default router;