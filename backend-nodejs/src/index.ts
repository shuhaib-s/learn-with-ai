import { coreConfig } from "./config/envs";
import express from "express";
import chatRouter from "./route/chat";
import authRouter from "./route/auth";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
const app = express();

app.use(cors({
    origin: coreConfig.CORS_ORIGIN?.split(","),
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(helmet())

app.use("/chat",chatRouter)
app.use("/auth",authRouter)

app.listen(coreConfig.PORT,()=>{
    console.log(`server is running on the port ${coreConfig.PORT} 🚀`);
})