import { Router } from "express";
import { getRecipes, getRecipeById, addRecipe, updateRecipe, deleteRecipe } from "../controllers/recipe.controller.js";

// Creates the router object
const router = Router();

// Routes for router
router.get("/", getRecipes)
router.post("/", addRecipe)
router.get("/:id", getRecipeById)
router.put("/:id", updateRecipe)
router.delete("/:id", deleteRecipe)

// Exports the router
export default router;