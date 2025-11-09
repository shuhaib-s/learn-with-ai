import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../service/auth.service";

export interface User {
    userId: number;
}

export const authMiddleware = (req:Request, res:Response, next:NextFunction) => {
    const token = req.cookies.token;
    if(!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const decoded: User = verifyToken(token) as User;
        if(!decoded) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const userId = decoded.userId;
        if(!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
}
 