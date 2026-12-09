import mongoose from "mongoose";

export const pointSchema = mongoose.Schema(
    {
    type : {type : String , enum:["Point"], required : true , default: "POINT"} ,
    coordinates : {type: [Number], required: true, validate: {validator : (c) => 
        Array.isArray(c) &&
        c.length === 2 &&
        c[0] >= -180 && c[0] <= 180 &&
        c[1] >= -90 && c[1] <= 90,
        message : "Les coordonees sont invalides [longitude, latitude] ou   -180 <=longitude <= 180, -90<=latitude<= 90 "
    },},},
    {_id : false}
)