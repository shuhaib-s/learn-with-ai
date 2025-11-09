import dotenv from 'dotenv';
dotenv.config();
// dotenv imported 

 export const coreConfig  ={
    PORT : process.env.PORT || 4050,
    JWT_SECRET : process.env.JWT_SECRET || "secret",
    CORS_ORIGIN : process.env.CORS_ORIGIN || "http://localhost:5173",
 }

 export const aiConfig = {
    OPENAI_API_KEY : process.env.OPENAI_API_KEY,
    GEMINI_API_KEY : process.env.GEMINI_API_KEY,
 }
