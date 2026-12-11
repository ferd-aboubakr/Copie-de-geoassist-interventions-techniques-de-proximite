import mongoose from "mongoose";
import { pointSchema } from "./geojsonPoint.js";

const siteSchema = mongoose.Schema({
    name:{type:String, required:true,trim:true },
    address:{type: String, required: true, trim:true},
    client:{type: mongoose.Schema.Types.ObjectId, ref: "User",required:true},
    secteur:{type: mongoose.Schema.Types.ObjectId, ref: "Secteur",required:true},
    location :{type: pointSchema, required:true},

})

siteSchema.index({location: "2dsphere"})

 export const Site = mongoose.model("Site", siteSchema)

