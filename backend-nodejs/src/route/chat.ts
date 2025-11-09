import { Router } from "express";
import { chatCompletionController, chatCompletionStreamController, createChatController, getAllChatsController, getAllMessagesByIdController } from "../controller/chat.controller";
import { authMiddleware } from "../middlewares/auth";

const chatRouter = Router();
chatRouter.use(authMiddleware);
chatRouter.post("/", createChatController)
chatRouter.put("/:chatId", chatCompletionController)
chatRouter.post("/:chatId/stream", chatCompletionStreamController)
chatRouter.get("/:chatId", getAllMessagesByIdController)
chatRouter.get("/", getAllChatsController)
export default chatRouter;