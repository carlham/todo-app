import { Schema, model, type InferSchemaType } from "mongoose";

const itemSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    explanation: { type: String, trim: true },
  },
  { timestamps: true },
);

export type ItemDocument = InferSchemaType<typeof itemSchema>;

export const Item = model("Item", itemSchema);
