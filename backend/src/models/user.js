import mongoose from "mongoose";
import { pointSchema } from "./geojsonPoint";
import bcrypt from 'bcrypt'

const userSchema = mongoose.Schema(
    {
    name:{type: String, required: true, trim:true} ,
    email: {
        type: String,
        required: true,
        unique :true,
        lowercase: true,
        trim: true,
        match: [[/^\S+@\S+\.\S+$/],"invalid email"]

    },
    passwordHash:{type: String, required: true, select:false},
    role:{type: String , enum:["client", "technician"],  required:true},
    isAvailable: {type: Boolean,
        default:false 
    },
    location:{type: pointSchema, default: null},
    locationUpdatedAt:{},

    },
    {}
)

userSchema.pre("save", async function (next) {
if(!this.isModified("passwordHash")) return next()
this.passwordHash = await bcrypt.hash(this.passwordHash, 12)    
next()
})



export default userSchema