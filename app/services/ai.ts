import Groq from "groq-sdk";

// Use EXPO_PUBLIC_ prefix for Expo to pick up the env variable
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || "";

const groq = new Groq({ 
    apiKey: GROQ_API_KEY,
    dangerouslyAllowBrowser: true // Necessary for client-side API calls in React Native
});

const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export type AiMode = 'beautify' | 'summarize' | 'poetic' | 'fix';

export const processText = async (inputText: string, mode: AiMode = 'beautify'): Promise<string> => {
    if (!inputText.trim()) return "";
    
    let systemPrompt = "You are a helpful AI assistant for a diary app.";
    switch (mode) {
        case 'beautify':
            systemPrompt = "Refine the diary entry to make it more expressive, beautiful, and emotionally resonant. Keep the original meaning.";
            break;
        case 'summarize':
            systemPrompt = "Summarize the diary entry into a concise and meaningful paragraph.";
            break;
        case 'poetic':
            systemPrompt = "Rewrite the diary entry in a poetic and lyrical style.";
            break;
        case 'fix':
            systemPrompt = "Fix the grammar, spelling, and punctuation of the diary entry while keeping its original tone.";
            break;
    }

    systemPrompt += " Return ONLY the processed text. Do not include any introductory or concluding remarks like 'Here is your refined entry:'. Just the text itself.";

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: inputText }
            ],
            model: DEFAULT_MODEL,
        });

        const refined = chatCompletion.choices[0]?.message?.content || "";
        return refined.trim().replace(/^"|"$/g, ''); // Remove leading/trailing quotes if the AI added them
    } catch (error: any) {
        console.error(`Error processing text (${mode}) with Groq:`, error);
        
        if (error.status === 429) {
            throw new Error("Groq API rate limit reached. Please wait a moment.");
        }
        
        throw new Error("Failed to process text. Please check your Groq API key.");
    }
};

export const suggestTitle = async (inputText: string): Promise<string> => {
    if (!inputText.trim()) return "";
    
    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { 
                    role: "system", 
                    content: "Suggest a short, poetic, and meaningful title for the given diary entry. Return ONLY the title text. No quotes, no preamble." 
                },
                { 
                    role: "user", 
                    content: inputText 
                }
            ],
            model: DEFAULT_MODEL,
        });

        const title = chatCompletion.choices[0]?.message?.content || "Untitled Memory";
        return title.trim().replace(/^"|"$/g, '');
    } catch (error: any) {
        console.error("Error suggesting title with Groq:", error);
        return "Untitled Memory";
    }
};
