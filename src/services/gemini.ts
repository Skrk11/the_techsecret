import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getNewsletterSummary() {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Search for the most significant AI news from the last 24 hours. Based on what you find, write a short, punchy, 3-sentence summary for the 'Live AI Curator Insight' section of the The Secret newsletter landing page. Focus on the most impactful breakthrough or release.",
    config: {
      systemInstruction: "You are a world-class tech editor for The Secret. You provide real-time, grounded insights based on the latest news.",
      tools: [{ googleSearch: {} }],
    }
  });

  const text = response.text;
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map(chunk => chunk.web)
    .filter(web => web && web.uri && web.title) || [];

  return { text, sources };
}

export async function getTopTrendingNews() {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Search for the top 10 most important and trending AI technology news stories from the last 24 hours. Provide a list of these 10 stories with their actual source URLs from the search results.",
    config: {
      systemInstruction: "You are a tech journalist. Return exactly 10 trending AI news items. For each item, you MUST provide a real, valid URL from the search results. Return the data in JSON format.",
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            url: { type: Type.STRING, description: "The actual URL of the news article" },
            source: { type: Type.STRING, description: "The name of the news source" }
          },
          required: ["title", "description", "url", "source"]
        }
      }
    }
  });

  try {
    const news = JSON.parse(response.text);
    // Ensure URLs are absolute
    return news.map((item: any) => ({
      ...item,
      url: item.url && !item.url.startsWith('http') ? `https://${item.url}` : item.url
    }));
  } catch (e) {
    console.error("Failed to parse trending news:", e);
    return [];
  }
}
