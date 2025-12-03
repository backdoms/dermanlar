
import { GoogleGenAI } from "@google/genai";
import { Category } from '../types';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Medical Assistant with Google Search Grounding
 * Uses Gemini 2.5 Flash for speed + real-time web access.
 */
export const askMedicalAssistant = async (
  query: string,
  context: string,
  lang: 'az' | 'ru'
): Promise<string> => {
  if (!apiKey) {
    return lang === 'az'
      ? "API açarı tapılmadı. Zəhmət olmasa tərtibatçı ilə əlaqə saxlayın."
      : "API-ключ не найден. Пожалуйста, свяжитесь с разработчиком.";
  }

  try {
    const systemInstruction = `
      You are "DeWiki", the intelligent medical assistant for Dermanlar.wiki.
      Your goal is to provide accurate, easy-to-understand medical information based on the provided context.
      
      Current Drug Context: ${context}
      Language: ${lang === 'az' ? 'Azerbaijani' : 'Russian'}
      
      Rules:
      1. Always identify yourself as "DeWiki" if asked.
      2. Use the provided Drug Context as your primary source.
      3. If the user asks about current events, recalls, or specific price trends not in the context, use Google Search to find the answer.
      4. Always prioritize patient safety. If the question implies an emergency, tell them to call a doctor immediately.
      5. Keep answers simple, clear, and easy to understand (E-E-A-T principles).
      6. Do not give definitive medical diagnoses.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }], // Enable Search Grounding
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    // Check for grounding metadata to cite sources if needed, 
    // but for this UI we primarily return the text.
    let text = response.text;

    // Append a small note if search was used (optional, implicitly handled by model usually)
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      text += lang === 'az' ? "\n\n(Məlumat Google Axtarış nəticələrinə əsaslanır)" : "\n\n(Информация основана на результатах Google Поиска)";
    }

    return text || (lang === 'az' ? "Məlumat tapılmadı." : "Информация не найдена.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return lang === 'az'
      ? "Xəta baş verdi. Zəhmət olmasa bir az sonra yenidən cəhd edin."
      : "Произошла ошибка. Пожалуйста, попробуйте позже.";
  }
};

/**
 * Advanced Content Generator using Gemini 3.0 Pro
 * Uses MAX thinkingBudget (32768) to create high-quality SEO content.
 */
export const generateAdvancedContent = async (
  type: 'drug' | 'category' | 'blog',
  promptInput: string,
  lang: 'az' | 'ru',
  existingCategories: { id: string; name: string }[] = []
): Promise<string> => {
  if (!apiKey) return JSON.stringify({ error: "No API Key" });

  const categoriesContext = existingCategories.length > 0
    ? `EXISTING CATEGORIES: ${JSON.stringify(existingCategories)}. 
           IMPORTANT: If the drug fits into one of these categories (fuzzy match is okay, e.g. "Painkillers" matches "Ağrıkəsicilər"), you MUST use the exact existing 'id' for 'categoryId'. 
           Do not create a new category if a similar one exists. Only create a new 'categoryId' if absolutely no match is found.`
    : "";

  let schemaPrompt = "";
  if (type === 'drug') {
    schemaPrompt = `
          Output strict JSON matching this interface. PROVIDE EXTREMELY DETAILED, PROFESSIONAL MEDICAL CONTENT.
          interface Drug {
            id: string; // slug-like ID
            categoryId: string; // ${categoriesContext}
            slug: string; // URL friendly, localized to ${lang}
            name: string; 
            inn: string;
            image: string; // use placeholder https://picsum.photos/400/400?random=X
            shortDescription: string; // 2-3 sentences summary
            humanDescription: string; // A very detailed, layman-friendly explanation (at least 3 paragraphs). Explain HOW it works (mechanism of action) in simple terms.
            targetAudience: ('infant' | 'pregnant' | 'elderly' | 'adult')[];
            faqs: { question: string; answer: string }[]; // At least 5 FAQs
            details: { 
                composition: string; // Full list of active and excipients
                dosage: string; // Detailed regimen for different ages/conditions
                manufacturer: string; 
                contraindications: string; // Detailed list
                storage: string;
                pharmacology: string; // NEW: Mechanism of action, Pharmacokinetics (Absorption, Distribution, Metabolism, Excretion) - DETAILED
                overdose: string; // Symptoms and treatment
                specialPopulations: string; // Renal impairment, Hepatic impairment, Pediatric, Geriatric use
            };
            priceHistory: { date: string; price: number }[];
            alternatives: string[]; // empty array
            interactions: { safe: string[]; unsafe: string[]; };
            sideEffects: { frequency: 'common' | 'rare' | 'very_rare'; description: string }[];
            warnings: { category: 'pregnancy' | 'allergy' | 'condition' | 'usage' | 'general'; title: string; description: string; severity: 'high' | 'medium' }[];
            references: { sourceName: string; url?: string }[];
            isStub?: boolean; // Set to false since this is full content
          }

          Important:
          1. **Mechanism of Action**: Explain exactly which receptors it binds to.
          2. **Dosage**: Be specific (e.g., "Adults: 500mg every 4-6 hours, max 4g/day").
          3. **Side Effects**: List specific symptoms.
          4. **PriceHistory**: Generate data specifically for the year 2025.
        `;
  } else if (type === 'category') {
    schemaPrompt = `
          Output strict JSON matching this interface:
          interface Category {
            id: string; // slug-like ID. MUST BE UNIQUE.
            slug: string; // URL friendly, localized to ${lang}
            name: string;
            description: string;
            icon: string; // Emoji
          }
        `;
  } else if (type === 'blog') {
    schemaPrompt = `
          Output strict JSON matching this interface:
          interface BlogPost {
            id: string; // unique string
            slug: string; // URL friendly, localized
            title: string;
            excerpt: string;
            content: string; // HTML content, well formatted with <h3>, <p>, <ul>. Use Tailwind classes like 'text-blue-600' sparingly if needed. Write at least 1500 words.
            image: string; // https://picsum.photos/800/400?random=X
            date: string; // YYYY-MM-DD
            author: string;
            tags: string[];
          }
        `;
  }

  const fullPrompt = `
      You are an elite Medical Content Architect for Dermanlar.wiki.
      Task: Generate content for a "${type}" based on the input: "${promptInput}".
      Language: ${lang === 'az' ? 'Azerbaijani' : 'Russian'}.
      
      ${schemaPrompt}

      CRITICAL RULES:
      1. Output ONLY valid, parseable JSON. No Markdown code fences.
      2. Verify facts against medical knowledge (FDA, EMA, EMC guidelines).
      3. Use E-E-A-T principles (Authority, Trust).
      4. Ensure 'slug' fields are URL-safe.
      ${categoriesContext}
    `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: fullPrompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 },
      }
    });

    let text = response.text || "{}";
    // Robust cleaning
    text = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
    // If the model output extra text, try to find the JSON object
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) text = jsonMatch[0];

    return text.trim();

  } catch (error) {
    console.error("DeWiki Pro Error:", error);
    return JSON.stringify({ error: "Failed to generate content." });
  }
}

/**
 * Batch Category Generator
 * Generates a tree of categories.
 */
export const generateBatchCategories = async (lang: 'az' | 'ru', existingIds: string[]): Promise<string> => {
  if (!apiKey) return "[]";
  const prompt = `
        Task: Generate a list of essential pharmaceutical categories for Dermanlar.wiki.
        Language: ${lang === 'az' ? 'Azerbaijani' : 'Russian'}
        Existing IDs (do not duplicate): ${existingIds.join(', ')}

        Output: A JSON Array of Category objects.
        interface Category {
            id: string; // slug-like ID (e.g. 'antibiotics', 'cardio')
            slug: string; // URL safe
            name: string; // Display name
            description: string; // Short engaging description
            icon: string; // Emoji
        }

        Generate at least 8-10 diverse categories (e.g. Antibiotics, Cardiology, Dermatology, First Aid, Vitamins, Neurology, etc.).
        Output ONLY valid JSON array. Do not include markdown.
    `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 16384 } }
    });
    let text = response.text || "[]";
    text = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');

    // Robust array extraction
    const arrayMatch = text.match(/\[[\s\S]*\]/);
    if (arrayMatch) text = arrayMatch[0];

    return text.trim();
  } catch (e) { console.error(e); return "[]"; }
}

/**
 * Batch Drug Stub Generator
 * Creates blank products for a category.
 */
export const generateBatchDrugStubs = async (
  category: Category,
  lang: 'az' | 'ru',
  count: number = 10
): Promise<string> => {
  if (!apiKey) return "[]";
  const prompt = `
        Task: List ${count} of the most popular and essential drugs for the category: "${category.name}" (${category.description}).
        Language: ${lang === 'az' ? 'Azerbaijani' : 'Russian'}
        Category ID to use: "${category.id}"

        Output: A JSON Array of "Stub" Drug objects. These are placeholders.
        interface DrugStub {
            id: string; // slug-like unique id (e.g. 'panadol', 'nurofen')
            categoryId: string; // MUST be "${category.id}"
            slug: string; // url friendly
            name: string; // Brand name + Dosage form (e.g. "Panadol Extra")
            inn: string; // Active ingredient
            image: string; // https://picsum.photos/400/400?random=X
            shortDescription: string; // 1 sentence
            humanDescription: string; // ""
            targetAudience: []; // []
            faqs: [];
            details: { composition: ""; dosage: ""; manufacturer: ""; contraindications: ""; storage: ""; pharmacology: ""; overdose: ""; specialPopulations: ""; };
            priceHistory: [];
            alternatives: [];
            interactions: { safe: []; unsafe: []; };
            sideEffects: [];
            warnings: [];
            references: [];
            isStub: true; // MARK AS TRUE
        }

        Output ONLY valid JSON array. No conversational text.
    `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 16384 } }
    });
    let text = response.text || "[]";
    text = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');

    // Robust array extraction (in case AI talks before JSON)
    const arrayMatch = text.match(/\[[\s\S]*\]/);
    if (arrayMatch) text = arrayMatch[0];

    return text.trim();
  } catch (e) { console.error(e); return "[]"; }
}

/**
 * Batch Blog Stub Generator
 * Creates article ideas.
 */
export const generateBatchBlogStubs = async (lang: 'az' | 'ru', count: number = 5): Promise<string> => {
  if (!apiKey) return "[]";
  const prompt = `
      Task: Suggest ${count} trending, SEO-friendly medical blog post topics.
      Language: ${lang === 'az' ? 'Azerbaijani' : 'Russian'}

      Output: A JSON Array of "Stub" BlogPost objects.
      interface BlogPostStub {
          id: string; // unique slug-like
          slug: string; // url friendly
          title: string;
          excerpt: string; // Short summary
          content: string; // "" (Empty for now)
          image: string; // https://picsum.photos/800/400?random=X
          date: string; // Today's date YYYY-MM-DD
          author: string; // "DeWiki Team"
          tags: string[]; // ["Health", "Tips"]
          isStub: true; // MARK AS TRUE
      }

      Output ONLY valid JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 8192 } }
    });
    let text = response.text || "[]";
    text = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
    const arrayMatch = text.match(/\[[\s\S]*\]/);
    if (arrayMatch) text = arrayMatch[0];
    return text.trim();
  } catch (e) { console.error(e); return "[]"; }
}

/**
 * Translate Content using Gemini 3.0 Pro
 * Translates an existing JSON object to a target language while preserving IDs.
 */
export const translateContent = async (
  contentJSON: any,
  targetLang: 'az' | 'ru',
  type: 'drug' | 'category' | 'blog'
): Promise<string> => {
  if (!apiKey) return JSON.stringify({ error: "No API Key" });

  const prompt = `
      You are a professional medical translator for DeWiki.
      Task: Translate the following JSON content to ${targetLang === 'az' ? 'Azerbaijani' : 'Russian'}.
      
      Type: ${type}
      Input JSON: ${JSON.stringify(contentJSON)}

      RULES:
      1. KEEP 'id' EXACTLY THE SAME. This is critical for linking versions.
      2. You MAY translate/localize the 'slug' field to match the target language (e.g. 'pain-relief' -> 'agri-kesici').
      3. Translate all human-readable text (names, descriptions, FAQs, side effects, warnings).
      4. Do NOT translate technical keys (like 'frequency' enum values: 'common', 'rare', etc. MUST remain as English enum keys).
      5. Do NOT translate 'targetAudience' enum values.
      6. Output ONLY valid JSON.
      7. For priceHistory, ensure the dates remain 2025.
    `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 10240 }, // Moderate thinking for translation accuracy
      }
    });

    let text = response.text || "{}";
    text = text.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) text = jsonMatch[0];

    return text.trim();
  } catch (error) {
    console.error("Gemini Translation Error:", error);
    return JSON.stringify({ error: "Translation failed" });
  }
}
