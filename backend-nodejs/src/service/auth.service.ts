import { coreConfig } from "../config/envs";
import jwt from "jsonwebtoken";
export const createToken = (userId: number) => {
    if(!coreConfig.JWT_SECRET) {
        throw new Error("JWT secret not configured");
    }
    return jwt.sign({ userId }, coreConfig.JWT_SECRET, { expiresIn: "1d" });
}

export const verifyToken = (token: string) => {
    if(!coreConfig.JWT_SECRET) {
        throw new Error("JWT secret not configured");
    }
    return jwt.verify(token, coreConfig.JWT_SECRET);
}