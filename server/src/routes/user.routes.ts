import { Router } from "express";
import { getAllUsers, getUserById, addUser, updateUser, deleteUser } from "../controllers/user.controller.js";

// Creates the router object
const router = Router();

// Routes for router
router.get("/", getAllUsers)
router.post("/", addUser)
router.get("/:id", getUserById)
router.put("/:id", updateUser)
router.delete("/:id", deleteUser)

// Exports the router
export default router;