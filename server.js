import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Initialise client OpenAI
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Endpoint principal pour ton coach
app.post("/api/coach", async (req, res) => {
  try {
    const { message, profile, history } = req.body;

    const systemPrompt = `
Tu es un coach sportif francophone RUNNOVA.
Tu donnes des conseils d'entraînement et de nutrition personnalisés, simples et sécurisés.
Profil utilisateur:
- Objectif: ${profile?.goal || "inconnu"}
- Niveau: ${profile?.level || "inconnu"}
- Matériel: ${profile?.equipment || "inconnu"}

Règles:
- Réponds en français.
- Donne des routines structurées (listes, séries, répétitions, temps de repos).
- Si l'utilisateur parle de douleur aiguë, blessure sérieuse, pathologie, dis de consulter un professionnel de santé.
`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...(history || []).slice(-6),
      { role: "user", content: message }
    ];

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",   // adapte au modèle que tu as disponible
      messages,
      temperature: 0.7
    });

    const replyText = completion.choices[0].message.content;
    res.json({ replyText });
  } catch (error) {
    console.error("Erreur LLM:", error);
    res.status(500).json({ error: "Erreur côté coach IA" });
  }
});

// Lancer le serveur
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`RUNNOVA coach API running on http://localhost:${port}`);
});
