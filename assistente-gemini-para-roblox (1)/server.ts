import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(cors());
  app.use(express.json());

  // Log de requisições para depuração
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });

  // API Routes
  app.post("/api/generate", async (req, res) => {
    const { prompt, context } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY não configurada" });
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            role: "user",
            parts: [{ text: `Você é um desenvolvedor especialista em Roblox Luau. 
            Gere código Luau de alta qualidade, otimizado e bem comentado para o Roblox Studio.
            
            Solicitação do Usuário: ${prompt}
            ${context ? `Contexto/Código Existente: ${context}` : ""}
            
            Retorne APENAS o bloco de código Luau. Não inclua explicações a menos que solicitado no prompt. 
            Use serviços padrão do Roblox (TweenService, HttpService, DataStoreService, etc.) quando apropriado.
            Os comentários no código devem estar em Português.` }]
          }
        ],
      });

      const response = await model;
      const text = response.text;
      
      const codeMatch = text.match(/```(?:lua|luau)?([\s\S]*?)```/);
      const cleanCode = codeMatch ? codeMatch[1].trim() : text.trim();

      res.json({ code: cleanCode });
    } catch (error: any) {
      console.error("Erro Gemini:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Endpoint ultra-flexível para o Roblox
  const robloxHandler = async (req: any, res: any) => {
    console.log(`[Roblox] Chamada recebida: ${req.method} ${req.url}`);
    
    // Pega o prompt do corpo (POST) ou da URL (GET)
    const prompt = req.query?.prompt || req.body?.prompt;
    const selection = req.query?.selection || req.body?.selection;
    
    if (!prompt) {
      console.log("[Roblox] Erro: Prompt não fornecido");
      return res.status(400).send("-- Erro: Prompt não fornecido. Use ?prompt=sua_pergunta");
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const result = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            role: "user",
            parts: [{ text: `Você é um desenvolvedor Roblox. Gere código Luau para: ${prompt}. 
            Contexto: ${selection || "Nenhum"}. 
            Retorne APENAS o código puro, sem explicações, sem markdown. Comentários em PT-BR.` }]
          }
        ],
      });

      res.setHeader('Content-Type', 'text/plain');
      const code = result.text.replace(/```(?:lua|luau)?/g, "").replace(/```/g, "").trim();
      res.send(code);
      console.log("[Roblox] Código enviado com sucesso!");
    } catch (error: any) {
      console.error("Erro Gemini:", error);
      res.status(500).send("-- Erro na IA: " + error.message);
    }
  };

  // Endpoint final e simplificado
  app.all("/api/generate", async (req: any, res: any) => {
    console.log(`[Roblox] Requisição: ${req.method}`);
    
    // Tenta pegar o prompt de qualquer lugar (Corpo ou URL)
    const prompt = req.body?.prompt || req.query?.prompt || req.body?.p || req.query?.p;
    
    if (!prompt) {
      return res.status(400).send("Erro: Prompt vazio");
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const result = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [{
          role: "user",
          parts: [{ text: `Gere código Roblox Luau para: ${prompt}. Retorne apenas o código puro, sem markdown.` }]
        }],
      });

      res.setHeader('Content-Type', 'text/plain');
      res.send(result.text.replace(/```(?:lua|luau)?/g, "").replace(/```/g, "").trim());
    } catch (error: any) {
      res.status(500).send("Erro: " + error.message);
    }
  });

  app.get("/api/test", (req, res) => {
    res.send("OK");
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
