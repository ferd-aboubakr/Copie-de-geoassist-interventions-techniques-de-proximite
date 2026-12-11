import mongoose from "mongoose";
import { pointSchema } from "./geojsonPoint";

const siteSchema = mongoose.Schema({
    name:{type:String, required:true,trim:true },
    client:{type: mongoose.Schema.Types.ObjectId, required:true},
    secteur:{type: mongoose.Schema.Types.ObjectId, required:true},
    location :{type: pointSchema, required:true},

})

siteSchema.index({index: "2dSphere"})

const Site = mongoose.model("Site", siteSchema)

