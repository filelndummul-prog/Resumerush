import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ResumeData, ResumeQuality } from "../types";

// Define the schema for the Gemini response
const resumeSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      title: { type: Type.STRING },
      email: { type: Type.STRING },
      summary: { type: Type.STRING },
      experience: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING } 
      },
      education: { type: Type.STRING },
      skills: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING } 
      },
      quality: { type: Type.STRING, enum: ["GOOD", "BAD"] },
      reason: { type: Type.STRING }
    },
    required: ["name", "title", "email", "summary", "experience", "education", "skills", "quality", "reason"],
  },
};

export const fetchResumes = async (): Promise<ResumeData[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found");
    throw new Error("API Key required");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Generate 10 fictional resume profiles for a Singaporean HR recruitment game.
    
    CRITERIA:
    - 5 resumes must be objectively "GOOD" (Professional, NUS/NTU/SMU/SUTD grads, experiences at Grab, Shopee, DBS, Singtel, GovTech, ByteDance, etc. Clear professional English).
    - 5 resumes must be objectively "BAD" (Unprofessional, "Ah Beng" vibes, Singlish in formal sections, complaining about NS (National Service), vague experience like 'Helping my father shop', typos, or weird demands).
    - The "BAD" ones should be funny or obviously red flags for a Singapore context, easily spotted in 6 seconds.
    - Mix them up randomly in the array.
    - Language: English (Singapore Standard English for Good, Colloquial/Broken for Bad).
    
    Make the names sound realistic for Singapore (e.g., Tan Wei Ming, Sarah Lim, Muthu Kumar, Siti Aishah, Jayden Lee).
    Format the experience strings to look like "Role at Company (Year-Year)".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: resumeSchema,
        temperature: 0.85, 
      },
    });

    const data = JSON.parse(response.text || "[]");
    
    // Add IDs and map string quality to Enum
    return data.map((item: any, index: number) => ({
      ...item,
      id: `resume-${index}-${Date.now()}`,
      quality: item.quality === "GOOD" ? ResumeQuality.GOOD : ResumeQuality.BAD
    }));

  } catch (error) {
    console.error("Error generating resumes:", error);
    // Fallback data in case of API failure to keep the app functional
    return getFallbackResumes();
  }
};

// Fallback data purely for robustness
const getFallbackResumes = (): ResumeData[] => [
  {
    id: "fb-1",
    name: "Alvin Tan",
    title: "Senior Software Engineer",
    email: "alvin.tan.zm@gmail.com",
    summary: "Full Stack Developer with 5 years experience in fintech. Specialized in React and Golang. Looking to drive innovation in the banking sector.",
    experience: ["Senior Dev at DBS Bank (2021-Present)", "Software Engineer at Shopee (2018-2021)"],
    education: "B.Comp, National University of Singapore (NUS)",
    skills: ["React", "Go", "Microservices", "Cloud Architecture"],
    quality: ResumeQuality.GOOD,
    reason: "Strong local experience (DBS, Shopee) and NUS degree."
  },
  {
    id: "fb-2",
    name: "Ah Beng",
    title: "Anything Also Can",
    email: "steady_bomba_88@hotmail.com",
    summary: "I am very hardworking one. If you hire me I confirm steady. Don't worry about my results, I got street smarts.",
    experience: ["Helper at Father's Durian Stall (2015-2023)", "Class Monitor (Primary 6)"],
    education: "University of Life (Yishun Campus)",
    skills: ["Driving Lorry", "Drinking Kopi", "Clash of Clans"],
    quality: ResumeQuality.BAD,
    reason: "Unprofessional tone, irrelevant experience, Singlish."
  },
   {
    id: "fb-3",
    name: "Cheryl Lim",
    title: "Marketing Manager",
    email: "cheryl.lim.xy@linkedin.com",
    summary: "Creative strategist with a track record of scaling direct-to-consumer brands in SEA. Expertise in digital marketing and brand positioning.",
    experience: ["Regional Marketing Lead at Grab (2020-Present)", "Brand Manager at Love, Bonito"],
    education: "B.Bus, Nanyang Technological University (NTU)",
    skills: ["Digital Strategy", "SEO/SEM", "Content Marketing", "Data Analytics"],
    quality: ResumeQuality.GOOD,
    reason: "Relevant regional experience and professional qualifications."
  }
];