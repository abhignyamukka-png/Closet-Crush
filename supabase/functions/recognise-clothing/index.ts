
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  try {
    const apiKey = Deno.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return json({ error: "AI service is not configured." }, 500);
    }

    const { imageBase64, mimeType } = await req.json();

    if (
      typeof imageBase64 !== "string" ||
      !allowedTypes.includes(mimeType) ||
      imageBase64.length > 12_000_000
    ) {
      return json({ error: "Please provide a valid, smaller clothing image." }, 400);
    }

    const imageUrl = `data:${mimeType};base64,${imageBase64}`;

    const aiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `You are a clothing recognition assistant for Closet Crush.
Analyse the clothing item in the image and return JSON only.
Do not identify people or infer personal characteristics.
If an attribute is uncertain, use "Unknown".
Return these fields:
{
  "name": "short garment name",
  "category": "tops | bottoms | dresses | outerwear | footwear | bags | accessories",
  "colours": ["colour names"],
  "pattern": "pattern description",
  "style": "style description",
  "occasions": ["occasion suggestions"],
  "description": "brief description of visible garment details"
}
Only describe the clothing item, not the person wearing it.`,
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Please identify this clothing item for my digital wardrobe.",
                },
                {
                  type: "image_url",
                  image_url: { url: imageUrl, detail: "high" },
                },
              ],
            },
          ],
        }),
      },
    );

    if (!aiResponse.ok) {
      const error = await aiResponse.text();
      console.error("OpenAI API error:", error);
      return json({ error: "Clothing recognition failed. Please try again." }, 502);
    }

    const result = await aiResponse.json();
    const content = result.choices?.[0]?.message?.content;

    if (!content) {
      return json({ error: "The AI returned an empty response." }, 502);
    }

    const suggestions = JSON.parse(content);

    const categories = [
      "tops",
      "bottoms",
      "dresses",
      "outerwear",
      "footwear",
      "bags",
      "accessories",
    ];

    if (!categories.includes(suggestions.category)) {
      suggestions.category = "Unknown";
    }

    return json({
      success: true,
      suggestions,
      requiresReview: true,
    });
  } catch (error) {
    console.error("Recognition error:", error);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});

