import { Request, Response } from "express";
import jsonData from "../../db.json";
import path from "path";
import { writeFile } from "fs/promises";
import { openaiService } from "../service/openai.service";

interface Message {
    role: string;
    content: string;
}
interface Chat {
    id: string;
    title: string;
    userId: number | undefined;
    messages?: Message[];
}

export const createChatController = async( req:Request, res:Response) => {
    try {
        const newChat: Chat = {
            id: Math.round(Date.now() + Math.random() * 399) + "".toString(),
            userId:req.user?.userId,
            title: "New Chat",
            messages:[]
        }
        
        const existingChats = jsonData as Chat[];
        existingChats.push(newChat);
        writeFile(path.join(__dirname,"../../db.json"),JSON.stringify(existingChats,null,2));
        return res.status(200).json({message:"chat created successfully",chatId:newChat.id})
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const chatCompletionController = async (req:Request, res:Response) =>{

    const message = req.body.message;
    const userId = req.user?.userId;
    const {chatId} = req.params;
    const messages = [
        {role:"system", content:" You are a helpful assistant that can answer questions about the user's study material."},
    ]
    // get all previous conversations and asnwers
     const previousChats = jsonData as Chat[];
     const userChats: Chat | undefined = previousChats.find(chat => chat.userId === userId && chat.id === chatId);
     let previousMessagesAndReply ="previous messages and answers: "
     if(userChats){
        userChats.messages?.forEach(message=>{
            previousMessagesAndReply += `\n type: ${message.role == "user" ? "question" : "reply"} \n content: ${message.content} `

        })
     }
    messages.push({role:"user", content:previousMessagesAndReply})
    messages.push({role:"user", content:message})
     console.log(messages);
     const response = await openaiService.chatCompletion(messages);
     const answer = response.choices[0].message.content;
     if( userChats &&  userChats?.messages ){
        userChats.messages.push({role:"user", content:message})
        userChats.messages.push({role:"assistant", content:answer})
        writeFile(path.join(__dirname,"../../db.json"),JSON.stringify(previousChats,null,2));
     }
    
    return res.status(200).json({message:answer})
}

export const chatCompletionStreamController = async (req:Request, res:Response) =>{
    try {
        const message = req.body.message;
        const userId = req.user?.userId;
        const {chatId} = req.params;
        
        const messages = [
            {role:"system", content:" You are a helpful assistant that can answer questions about the user's study material."},
        ]
        
        // get all previous conversations and answers
        const previousChats = jsonData as Chat[];
        const userChats: Chat | undefined = previousChats.find(chat => chat.userId === userId && chat.id === chatId);
        let previousMessagesAndReply = "previous messages and answers: "
        
        if(userChats){
            userChats.messages?.forEach(message=>{
                previousMessagesAndReply += `\n type: ${message.role == "user" ? "question" : "reply"} \n content: ${message.content} `
            })
        }
        
        messages.push({role:"user", content:previousMessagesAndReply})
        messages.push({role:"user", content:message})
        
        // Save user message immediately
        if(userChats && userChats?.messages){
            userChats.messages.push({role:"user", content:message})
        }
        
        // Set up SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        
        // Get streaming response from OpenAI
        const stream = await openaiService.chatWithLama32(messages);
        
        let fullResponse = '';
        
        // Stream the response chunk by chunk
        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || '';
            if (content) {
                fullResponse += content;
                // Send each chunk to the client
                res.write(`data: ${JSON.stringify({ content, done: false })}\n\n`);
            }
        }
        
        // Send completion signal
        res.write(`data: ${JSON.stringify({ content: '', done: true })}\n\n`);
        
        // Save the complete response to database
        if(userChats && userChats?.messages){
            userChats.messages.push({role:"assistant", content:fullResponse})
            writeFile(path.join(__dirname,"../../db.json"),JSON.stringify(previousChats,null,2));
        }
        
        res.end();
    } catch (error) {
        console.error('Streaming error:', error);
        res.write(`data: ${JSON.stringify({ error: 'An error occurred while streaming', done: true })}\n\n`);
        res.end();
    }
}

export const getAllMessagesByIdController = async (req:Request, res:Response) => {
    try {
        const userId = req.user?.userId;
        const {chatId} = req.params;
        const previousChats = jsonData as Chat[];
        const userChats: Chat | undefined = previousChats.find(chat => chat.userId === userId && chat.id === chatId);
        return res.status(200).json({chat:userChats})
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}


export const getAllChatsController = async (req:Request, res:Response)=>{
    try {
        const userId = req.user?.userId;
        const previousChats = jsonData as Chat[];
        const userChats = previousChats.filter(chat => chat.userId === Number(userId));
        const chats = userChats.map(chat => {
            const firstMessage = chat.messages?.[0]?.content;
            return {
                id: chat.id,
                title: firstMessage && firstMessage.trim() 
                    ? (firstMessage.substring(0, 30) + (firstMessage.length > 30 ? "..." : ""))
                    : "New Chat"
            }
        })
        return res.status(200).json({chats:chats})
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}