"use server";
import { generateImposterResponses } from "@/ai/flows/imposter-response-generation";

export async function getImposterOptions(word: string) {
  try {
    const response = await generateImposterResponses({
      word,
      numResponses: 4,
    });
    return response.responses;
  } catch (error) {
    console.error("Error generating imposter responses:", error);
    // Provide fallback options if AI fails
    return [
      "I'm still thinking...",
      "That's an interesting one.",
      "What was the category again?",
      "Let me think for a second.",
    ];
  }
}
