import Groq from "groq-sdk";

// Use EXPO_PUBLIC_ prefix for Expo to pick up the env variable
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || "";

const groq = new Groq({ 
    apiKey: GROQ_API_KEY,
    dangerouslyAllowBrowser: true // Necessary for client-side API calls in React Native
});

const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export const refineText = async (inputText: string): Promise<string> => {
    if (!inputText.trim()) return "";
    
    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { 
                    role: "system", 
                    content: "You are a helpful assistant that refines diary entries to make them more expressive, beautiful, and emotionally resonant, while keeping the original meaning and tone." 
                },
                { 
                    role: "user", 
                    content: inputText 
                }
            ],
            model: DEFAULT_MODEL,
        });

        const refined = chatCompletion.choices[0]?.message?.content || "";
        return refined.trim();
    } catch (error: any) {
        console.error("Error refining text with Groq:", error);
        
        if (error.status === 429) {
            throw new Error("Groq API rate limit reached. Please wait a moment.");
        }
        
        throw new Error("Failed to refine text. Please check your Groq API key.");
    }
};

export const suggestTitle = async (inputText: string): Promise<string> => {
    if (!inputText.trim()) return "";
    
    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { 
                    role: "system", 
                    content: "Suggest a short, poetic, and meaningful title for the given diary entry. Return ONLY the title, no quotes or explanation." 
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
