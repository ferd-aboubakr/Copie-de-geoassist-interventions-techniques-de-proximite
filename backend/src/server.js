import express from 'express'
import dotenv from 'dotenv'

dotenv.config()
const port = process.env.PORT || 3000


const app = express()
app.use(express.json())

app.get('/api/health' ,(req,res) => {
  res.json({msg: "hello"})
})


app.listen(port || 3000, () => console.log(`app running on port http://localhost:${port}`))