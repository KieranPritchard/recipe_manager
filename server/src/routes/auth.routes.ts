import { Router } from "express";
import { authenticateUser, loginUser, logout, resetPassword } from "../controllers/auth.controller.js";

// Creates the router object
const router = Router();

// Routes for router
router.post("/", loginUser)
router.get("/", authenticateUser)
router.get("/logout", logout)
router.post("/reset-password", resetPassword)

// Exports the router
export default router;