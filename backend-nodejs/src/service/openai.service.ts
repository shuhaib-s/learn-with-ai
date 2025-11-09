import OpenAI from "openai";
import { aiConfig } from "../config/envs";

class OpenAiService {
    private openai: any;
    model;
    constructor(){
         this.openai = new OpenAI({apiKey:aiConfig.OPENAI_API_KEY})
         this.model = 'gpt-5-nano'
    }

    chatCompletion(messages:any[]){
        return this.openai.chat.completions.create({
            model: this.model,
            messages: messages})

    }

    chatCompletionStreaming(messages:any[]){
        return this.openai.chat.completions.create({
            model: this.model,
            messages: messages,
            stream: true
        })
    }
    //need to do streaming
    chatWithLama32(messages:any[]){
        const opnai = new OpenAI({baseURL:"http://127.0.0.1:11434/v1", apiKey:"ollama"})
        return opnai.chat.completions.create({
            model: "llama3.2:latest",
            messages: messages,
            stream: true
        });
    }
}
export const openaiService = new OpenAiService();