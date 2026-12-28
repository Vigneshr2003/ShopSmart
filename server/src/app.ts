import express from "express";
import type { Application } from "express";
import cors from "cors";

import userRouter from "./routes/userRoutes.js";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use("/api/users", userRouter)

export default app