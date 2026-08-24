import { Router } from "express";
import {addListItem, getList} from "../controllers/list.controller.js";
import {deleteRecipe} from "../controllers/recipe.controller.js";

// Creates the router object
const router = Router();

// Routes for router
router.get("/", getList)
router.post("/", addListItem)
router.delete("/:id", deleteRecipe)

// Exports the router
export default router;