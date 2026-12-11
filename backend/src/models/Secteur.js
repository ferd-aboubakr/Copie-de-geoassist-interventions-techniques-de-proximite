import mongoose from "mongoose";

const secteurSchema = mongoose.Schema({
   code: {type:String, required:true, trim:true},
    label:{type: String, required: true, trim:true},
    isActive:{type: Boolean, default:true},
})

export const Secteur = mongoose.model("Secteur", secteurSchema)