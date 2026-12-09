import mongoose from "mongoose";
import { pointSchema} from "./geojsonPoint.js"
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
        match: [/^\S+@\S+\.\S+$/,"invalid email"]

    },
    passwordHash:{type: String, required: true, select:false},
    role:{type: String , enum:["client", "technicien"],  required:true},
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
})

userSchema.methods.comparePassword = function (plain) {
    return bcrypt.compare(plain, this.passwordHash)
}

export const User = mongoose.model("User",userSchema)



