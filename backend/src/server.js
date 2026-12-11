import express from 'express'
import dotenv from 'dotenv'
import {connectDB} from './db.js'
import { authRouter } from './routes/auth.js'
import cors from 'cors'
import { ApiError } from './errors.js'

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



// 404 : route inconnue APRÈS toutes les routes déclarées)
app.use((req, res, next) => {
  next(new ApiError(404, 'Route introuvable.'))
})

// tout next(err) du code arrive ici
app.use((err, req, res, next) => {
  const status = err.status || 500
  res.status(status).json({ message: err.message || 'Erreur interne du serveur.' })
})

app.listen(port || 3000, () => console.log(`app running on port http://localhost:${port}`))