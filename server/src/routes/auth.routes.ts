import { Router } from "express";
import { authenticateUser, loginUser } from "../controllers/auth.controller.js";

// Creates the router object
const router = Router();

// Routes for router
router.post("/", loginUser)
router.get("/", authenticateUser)

// Exports the router
export default router;