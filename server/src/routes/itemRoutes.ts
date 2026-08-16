import { Router } from "express";
import { listItems, createItem, deleteItem, explainItem } from "../controllers/itemController.js";

export const itemRouter = Router();

itemRouter.get("/", listItems);
itemRouter.post("/", createItem);
itemRouter.delete("/:id", deleteItem);
itemRouter.post("/:id/explain", explainItem);
