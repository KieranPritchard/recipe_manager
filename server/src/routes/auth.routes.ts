import { Router } from "express";
import { loginUser } from "../controllers/auth.controller.js";

// Creates the router object
const router = Router();

// Routes for router
router.post("/", loginUser)

// Exports the router
export default router;