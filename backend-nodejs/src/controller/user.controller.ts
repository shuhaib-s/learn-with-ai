import { Request, Response } from "express";
import users from "../../users.json"
import path from "path";
 
import { writeFile } from "fs/promises";
import { createToken, verifyToken } from "../service/auth.service";

export const registerUserController = async (req:Request, res:Response) => {
    try {
        const {email,password} = req.body;
        const newUser = {
            id: Math.round(Date.now() + Math.random() * 399) + "".toString(),
            email,
            password,
        }
        const existingUsers = users as any[];
        existingUsers.push(newUser);
        writeFile(path.join(__dirname,"../../users.json"),JSON.stringify(users,null,2));
        return res.status(200).json({message:"User registered successfully",user:newUser.id});
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}


export const loginUserController = async (req:Request, res:Response) => {
    try {
        const {email,password} = req.body;
        const existingUsers = users as any[];
        const user = existingUsers.find((user:any) => user.email === email && user.password === password);
        if(!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const token = createToken(Number(user.id));
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });
        return res.status(200).json({message:"User logged in successfully", userId: user.id});
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const verifyTokenController = async (req:Request, res:Response) => {
    try {
        const token = req.cookies.token;
        if(!token) {
            return res.status(401).json({ message: "No token provided" });
        }
        const decoded = verifyToken(token) as { userId: number };
        return res.status(200).json({ userId: decoded.userId });
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

export const logoutController = async (req:Request, res:Response) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        });
        return res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}