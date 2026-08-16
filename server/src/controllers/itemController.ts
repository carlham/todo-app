import type { Request, Response, NextFunction } from "express";
import type { CreateItemInput } from "@mern-ts-app/shared";
import { Item } from "../models/Item.js";
import { anthropic } from "../lib/anthropic.js";

export async function listItems(_req: Request, res: Response, next: NextFunction) {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
}

export async function createItem(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as CreateItemInput;
    if (!body.name) {
      res.status(400).json({ message: "name is required" });
      return;
    }
    const item = await Item.create({ name: body.name, description: body.description });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
}

export async function deleteItem(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await Item.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ message: "item not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function explainItem(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      res.status(404).json({ message: "item not found" });
      return;
    }

    const prompt = `Task: ${item.name}${item.description ? `\nDetails: ${item.description}` : ""}\n\nGive a short, actionable tip or explanation to help complete this task.`;

    const message = await anthropic.messages.create({
      model: "claude-opus-5",
      max_tokens: 512,
      output_config: { effort: "low" },
      system:
        "You are a helpful assistant that gives short, actionable tips for to-do list tasks. Respond in 1-3 concise sentences with no preamble, markdown, or tags.",
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    const explanation = textBlock && textBlock.type === "text" ? textBlock.text : "";

    item.explanation = explanation;
    await item.save();
    res.json(item);
  } catch (err) {
    next(err);
  }
}
