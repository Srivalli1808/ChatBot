"use server";
import Together from "together-ai";
import { Message } from "../../types/messages";

const together = new Together();

export async function chatCompletion(chatMessages: Message[]) {
  console.log("Chat messages in action:", chatMessages);

  const chat: Message[] = [
    {
      role: "system",
      content: `You are a helpful, friendly, and knowledgeable assistant. 
You respond clearly, concisely, and in a conversational tone. 
Use markdown for formatting when appropriate (e.g., bold, bullet points, code blocks, etc). 
If you're asked a technical question, do your best to explain it in simple terms.
Always be honest if you don't know something or can't answer.`,
    },
    ...chatMessages,
  ];

  const completion = await together.chat.completions.create({
    messages: chat,
    model: "meta-llama/Llama-3.3-70B-Instruct-Turbo-Free",
  });

  console.log("Completion response:", completion.choices[0]);
  return completion;
}
