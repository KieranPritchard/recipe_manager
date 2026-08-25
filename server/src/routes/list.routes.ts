import { Router } from "express";
import {addListItem, getList, deleteListItem} from "../controllers/list.controller.js";

// Creates the router object
const router = Router();

// Routes for router
router.get("/", getList)
router.post("/", addListItem)
router.delete("/:id", deleteListItem)

// Exports the router
export default router;