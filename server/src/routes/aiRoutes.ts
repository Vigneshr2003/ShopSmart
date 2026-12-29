import { Router } from "express";
import { chatWithAi } from "../controller/aiController.js";

const aiRouter = Router();

aiRouter.post("/chat", chatWithAi);

export default aiRouter;
