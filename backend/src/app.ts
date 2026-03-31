import express from "express";
import cors from "cors";
import resumeRoutes from "./routes/resumeRoutes.js";
import branchRoutes from "./routes/branchRoutes.js";
import commitRoutes from "./routes/commitRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use(resumeRoutes);
app.use(branchRoutes);
app.use(commitRoutes);

export default app;
