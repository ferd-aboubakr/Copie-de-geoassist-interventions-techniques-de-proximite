import express from 'express'
import dotenv from 'dotenv'
import {connectDB} from './db.js'
import { authRouter } from './routes/auth.js'
import cors from 'cors'

dotenv.config()
const port = process.env.PORT || 3000


const app = express()
app.use(cors())
app.use(express.json())

connectDB(process.env.MONGODB_URI)


app.get('/api/health' ,(req,res) => {
  res.json({msg: "hello"})
})


app.use("/api/auth", authRouter);



app.listen(port || 3000, () => console.log(`app running on port http://localhost:${port}`))