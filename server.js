const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();

/* ================= Middlewares ================= */
app.use(cors());
app.use(express.json({ limit: "10mb" }));

/* ================= API KEY ================= */
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("❌ API_KEY is missing in environment variables");
}

/* ================= AI ROUTE ================= */
app.post("/ai", async (req, res) => {
  try {
    const { text, type } = req.body;

    if (!text) {
      return res.status(400).json({ error: "No text provided" });
    }

    let prompt = "";

    switch (type) {
      case "summary":
        prompt = "لخص هذا الدرس بشكل واضح ومختصر:\n\n" + text;
        break;

      case "test":
        prompt = "أنشئ اختبار من هذا النص مع أسئلة متنوعة:\n\n" + text;
        break;

      case "worksheet":
        prompt = "أنشئ ورقة عمل تعليمية من هذا النص:\n\n" + text;
        break;

      case "ai_teacher":
        prompt = "اشرح هذا الدرس كمعلم ذكي بأسلوب مبسط:\n\n" + text;
        break;

      default:
        prompt = text;
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: "Gemini API Error",
        details: data
      });
    }

    const result =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "لم يتم إرجاع نتيجة من الذكاء الاصطناعي";

    return res.json({ result });

  } catch (error) {
    console.error("AI ERROR:", error);
    return res.status(500).json({
      error: "Server Error",
      details: error.message
    });
  }
});

/* ================= Start Server ================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});