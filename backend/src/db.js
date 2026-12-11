import mongoose from 'mongoose'
import dotenv from 'dotenv'

export async function connectDB(uri) {
    await mongoose.connect(uri)
    console.log("MongoDB connectée :", mongoose.connection.name)
    
}