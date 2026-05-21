import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit for base64 transfers
app.use(express.json({ limit: "15mb" }));

// Lazy initialiser for GoogleGenAI
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined in your environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. API: Check if Gemini is configured
app.get("/api/config", (req, res) => {
  res.json({
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
  });
});

// 2. API: Generate Marketplace Detail Page Copywriting
app.post("/api/generate-copy", async (req, res) => {
  try {
    const {
      productName,
      brandName,
      targetAudience,
      keywords,
      point1,
      point2,
    } = req.body;

    const gemini = getGemini();

    const prompt = `
      오픈마켓(스마트스토어, 쿠팡 등) 상품 상세페이지에 공급될 상업용 카피라이팅을 작성해주세요.
      단단히 가공된 세련되고 감성적인 전문 브랜드 마케터 톤으로 작성해야 하며, 한국어를 기본으로 합니다.

      제품 사양 정보:
      - 브랜드명: ${brandName || "ShoeneakerS"}
      - 상품명: ${productName || "프리미엄 러너 고기능 스니커즈"}
      - 주요 타겟군: ${targetAudience || "패션과 기능을 동시에 챙기고 싶은 2030 남녀"}
      - 브랜드 핵심 키워드: ${keywords || "편안함, 통기성, 가벼움, 내구성, 데일리 스타일링"}
      - 핵심 특징 1 (기획의도): ${point1 || "장시간 착용해도 무리 없는 최고의 쿠셔닝 테크놀로지"}
      - 핵심 특징 2 (기획의도): ${point2 || "스포티한 라인과 모던 퓨처리즘을 담은 데일리 아웃핏 디자인"}

      반드시 아래 JSON 모델에 정확히 부합하는 순수 JSON 형식으로 결과를 출력해주세요. 추가 코멘트나 설명 없이 JSON 문자열만 반환하세요.
      모든 필드를 작성해주시고, 한국어 문구는 소비자의 자극적이지 않되 고급스러운 구매 욕구를 드높이도록 정성껏 서술해주세요.

      JSON 구조:
      {
        "heroBrand": "영문 또는 한글 브랜드 헤더 문구 (예: HIGH-PERFORMANCE EQUIPMENT)",
        "heroTitle": "메인 히어로 화보에 들어갈 대담하고 감각적인 메인 타이틀 카피 (1~2줄)",
        "heroHooks": [
          "히어로 부분에 들어갈 세련된 체크박스 세일즈 포인트 훅 (1단계)",
          "히어로 부분에 들어갈 세련된 체크박스 세일즈 포인트 훅 (2단계)",
          "히어로 부분에 들어갈 세련된 체크박스 세일즈 포인트 훅 (3단계)"
        ],
        "pageProductName": "상세페이지 중앙에 노출되는 완전하고 정성스런 최종 스마트스토어/쿠팡용 상품 판매명",
        "pageProductDesc": "상품의 본질을 한눈에 알 수 있도록 영감을 불러일으키는 감성적인 서브 슬로건 문장",
        "feature1Title": "첫 번째 포인트(쿠셔닝 등)의 시목을 끄는 세련된 소제목",
        "feature1Desc": "첫 번째 포인트에 대한 디테일한 세일즈 소구형 스토리텔링 문장 (소비자 관점의 효용성 부각, 공백 포함 150자 내외)",
        "feature2Title": "두 번째 포인트(디자인/소재 등)의 시목을 끄는 세련된 소제목",
        "feature2Desc": "두 번째 포인트에 대한 구체적이며 감동적인 스토리텔링 설명글 (소비자 혜택 중심, 공백 포함 150자 내외)"
      }
    `;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "heroBrand",
            "heroTitle",
            "heroHooks",
            "pageProductName",
            "pageProductDesc",
            "feature1Title",
            "feature1Desc",
            "feature2Title",
            "feature2Desc",
          ],
          properties: {
            heroBrand: { type: Type.STRING },
            heroTitle: { type: Type.STRING },
            heroHooks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            pageProductName: { type: Type.STRING },
            pageProductDesc: { type: Type.STRING },
            feature1Title: { type: Type.STRING },
            feature1Desc: { type: Type.STRING },
            feature2Title: { type: Type.STRING },
            feature2Desc: { type: Type.STRING },
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Gemini returned an empty text response.");
    }

    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Error generating copywriting:", error);
    res.status(500).json({
      error: "상세페이지 카피라이팅 작성에 실패했습니다.",
      details: error.message || error,
    });
  }
});

// 3. API: Rewrite block with AI prompt
app.post("/api/rewrite-text", async (req, res) => {
  try {
    const { originalText, instruction } = req.body;
    if (!originalText || !instruction) {
      return res.status(400).json({ error: "원본 텍스트와 수정 요청사항이 필요합니다." });
    }

    const gemini = getGemini();

    const prompt = `
      다음 원본 텍스트를 사용자가 제공한 요청사항에 맞추어 전문 카피라이터 스타일로 윤문 및 수정해주시기 바랍니다.
      오직 수정된 한글 문장 단 하나만 친절하고 깔끔하게 출력해 주세요. 인사말, 이메일 형식 또는 따옴표 따위는 포함하지 마십시오.

      [원본 텍스트]
      ${originalText}

      [수정 요청사항]
      ${instruction}
    `;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text?.trim() || originalText;
    res.json({ rewrittenText: text });
  } catch (error: any) {
    console.error("Error rewriting copy:", error);
    res.status(500).json({
      error: "카피 수정에 실패했습니다.",
      details: error.message || error,
    });
  }
});

// 4. API: Generate Realistic Product Image using edit/gen models
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "이미지 프롬프트가 누락되었습니다." });
    }

    const gemini = getGemini();

    // Use default reliable gemini-2.5-flash-image
    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            text: `${prompt}, commercial product studio photography, clean product catalog aesthetic, highly detailed, soft warm lighting, professional studio setting, crisp details, 4k.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    let base64Image: string | null = null;
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64Image) {
      throw new Error("No image was returned from Gemini image generation.");
    }

    res.json({
      imageUrl: `data:image/png;base64,${base64Image}`,
    });
  } catch (error: any) {
    console.warn("AI Image Generation failed or is not available. Falling back to high-quality stock photo.", error.message);
    
    // Fallback: Generate a query words from prompt or use a beautiful athletic runner high quality image database
    // We can fallback to a beautiful Curated Unsplash item to maintain functional flow.
    const keywords = ["sneaker", "shoes", "athletic", "fashion", "sport", "aesthetic"];
    const randomKeyword = keywords[Math.floor(Math.random() * keywords.length)];
    const fallbackUrls = [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80", // Red Nike
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80", // Yellow Nike in air
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80", // Purple pink style
      "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80", // Running sole shoe
      "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=80", // Active running shoe on desk
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80"  // Casual premium sneakers
    ];
    
    const matchedUrl = fallbackUrls[Math.floor(Math.random() * fallbackUrls.length)];

    res.json({
      imageUrl: matchedUrl,
      isFallback: true,
      message: "AI 이미지 생성 모델 미지원으로 감성 스탁 사진으로 대체 노출되었습니다.",
    });
  }
});

// Setup Vite or production serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Marketus Server] Running at http://localhost:${PORT}`);
  });
}

startServer();
