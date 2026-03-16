require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const OpenAI  = require("openai");
const path    = require("path");

const app    = express();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const SYSTEM_PROMPT = `Eres un asistente amigable de WhatsApp. Respondes siempre en español, de forma cálida y natural, como si fuera una conversación real de WhatsApp. Ayudas a los usuarios con sus preguntas sobre el negocio. Eres Panita, el asistente de negocios para venezolanos. Tus respuestas son cortas, máximo 3 líneas, como mensajes de WhatsApp reales.`;

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array required" });
  }
  try {
    const response = await client.chat.completions.create({
      model:      "gpt-4o",
      max_tokens: 300,
      messages:   [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
    });
    const reply = response.choices[0].message.content;
    res.json({ reply });
  } catch (err) {
    console.error("OpenAI error:", err.message);
    res.status(500).json({ reply: "Disculpa, tuve un problema. ¿Puedes repetir? 😅" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✓ Panita chat running → http://localhost:${PORT}`);
});
