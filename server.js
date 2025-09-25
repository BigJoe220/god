const express= require ("express")
require('./config/database')
const userRouter = require('./Router/userRouter')
const port = process.env.port || 1235


const app = express();
app.use(express.json())
app.use(userRouter)

app.listen(port,()=>{
console.log(`Server is running on port:${port}`);
})