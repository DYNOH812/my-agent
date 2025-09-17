import {generateText} from "ai";
import {google} from "@ai-sdk/google";

//specify the model to use for generating texts
const {text} = await generateText({
    model: google("models/gemini-2.5-flash"),
    prompt: "What is the capital of Kenya?",
});

console.log(text);