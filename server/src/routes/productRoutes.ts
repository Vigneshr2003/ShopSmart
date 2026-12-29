import { Router } from "express";
import { getProduct, getProducts } from "../controller/productController.js";

const productRouter = Router();

productRouter.get("/", getProducts);
productRouter.get("/:identifier", getProduct);

export default productRouter;
