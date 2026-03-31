import { Router } from "express";
import {
  createResumeHandler,
  getResumeHandler,
  getResumeTreeHandler,
  listResumesHandler,
} from "../controllers/resumeController.js";

const resumeRoutes = Router();

resumeRoutes.post("/resumes", createResumeHandler);
resumeRoutes.get("/resumes", listResumesHandler);
resumeRoutes.get("/resumes/:id", getResumeHandler);
resumeRoutes.get("/resumes/:id/tree", getResumeTreeHandler);

export default resumeRoutes;
