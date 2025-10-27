
import { GoogleGenAI } from "@google/genai";

export async function generateBrief(idea: string): Promise<string> {
  if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
    return "Error: API key is not configured. Please set the API_KEY environment variable.";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are an expert creative director writing a project brief for a creative team.
    Your tone is clear, concise, and inspiring.
    Based on the following user idea, generate a structured project brief.

    **User Idea:** "${idea}"

    The brief must include the following sections, formatted with Markdown:
    - **Objective:** What is the primary goal of this project? (e.g., increase brand awareness, drive sales, generate leads).
    - **Target Audience:** Who are we trying to reach? Be specific (demographics, interests, pain points).
    - **Key Message:** What is the single most important thing we want to communicate?
    - **Deliverables:** What specific assets need to be created? (e.g., 3x social media videos, 1x landing page design, 5x banner ads). Be specific and list them.
    - **Tone of Voice:** What should the brand personality feel like? (e.g., playful and witty, professional and authoritative, warm and empathetic).
    - **Mandatories & Restrictions:** Are there any logos, brand colors, taglines, or legal disclaimers that MUST be included? Anything to avoid?

    Generate the brief now.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating brief with Gemini API:", error);
    return "An error occurred while generating the brief. Please try again.";
  }
}
