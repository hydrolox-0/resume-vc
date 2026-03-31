import { Router } from "express";
import {
  createBranchHandler,
  listBranchCommitsHandler,
} from "../controllers/branchController.js";

const branchRoutes = Router();

branchRoutes.post("/branches", createBranchHandler);
branchRoutes.get("/branches/:branch_id/commits", listBranchCommitsHandler);

export default branchRoutes;
