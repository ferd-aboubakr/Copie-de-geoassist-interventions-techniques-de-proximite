import mongoose from "mongoose";
import { pointSchema } from "./geojsonPoint.js";

const STATUSES = ["a_prendre_en_charge", "affectee", "en_cours", "terminee"];

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, minlength: 1, maxlength: 1000, trim: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const interventionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  client: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  site: { type: mongoose.Schema.Types.ObjectId, ref: "Site", required: true },
  secteur: { type: mongoose.Schema.Types.ObjectId, ref: "Secteur", required: true },
  technician: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  location: { type: pointSchema, required: true },
  status: { type: String, enum: STATUSES, default: "a_prendre_en_charge" },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
  history: { type: [historySchema], default: [] },
  notes: { type: [noteSchema], default: [] },
});
interventionSchema.index({ location: "2dsphere" });

export const Intervention = mongoose.model("Intervention", interventionSchema);
export { STATUSES };