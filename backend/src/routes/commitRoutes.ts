import { Router } from "express";
import {
  createCommitHandler,
  getCommitHandler,
} from "../controllers/commitController.js";

const commitRoutes = Router();

commitRoutes.post("/commits", createCommitHandler);
commitRoutes.get("/commits/:commit_id", getCommitHandler);

export default commitRoutes;
