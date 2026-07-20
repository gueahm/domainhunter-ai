const { OpenAI } = require("openai");

const apiKey = process.env.OPENAI_API_KEY;
let openai = null;
if (apiKey) {
  openai = new OpenAI({ apiKey });
}

/**
 * Analyzes a text / post to detect buying signals and score them.
 * Fallback to local heuristic rule engine if OpenAI key is not set.
 */
async function analyzePostWithAI(postContent, companyName) {
  const signalKeywords = {
    "Product Launch": ["launching", "introducing", "new product", "beta", "private beta", "early access", "product launch", "new ai platform", "new saas"],
    "Rebranding": ["rebranding", "brand refresh", "new identity", "website redesign", "domain change", "rename"],
    "Funding": ["funding", "series a", "series b", "investment", "raised", "secured"],
    "Hiring": ["hiring", "expansion", "join our team", "careers"],
    "Acquisition": ["acquisition", "merger", "acquired", "acquires"],
    "Growth": ["startup", "growth", "expanding", "scale", "accelerator"]
  };

  if (openai) {
    try {
      const prompt = `
You are an expert AI business analyst. Analyze this company update post and determine if it shows any buying signals (specifically for domain names or brand expansion).

Company: ${companyName}
Post content: "${postContent}"

Return a JSON object with the following fields:
- detectedSignal: string (Choose exactly one: "Product Launch", "Rebranding", "Funding", "Hiring", "Acquisition", "Growth", or "None")
- signalScore: number (0 to 100, indicating strength of the buyer signal)
- signalKeywords: string[] (list of keywords from the text that triggered this signal)
- analysis: string (a short 1-sentence analysis of the signal)
`;
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });

      const parsed = JSON.parse(response.choices[0].message.content);
      return {
        detectedSignal: parsed.detectedSignal || "None",
        signalScore: Number(parsed.signalScore) || 0,
        signalKeywords: parsed.signalKeywords || [],
        analysis: parsed.analysis || ""
      };
    } catch (error) {
      console.warn("⚠️ OpenAI call failed, falling back to heuristics:", error.message);
    }
  }

  // --- Resilient Local Heuristic / NLP Rule Engine ---
  const lowerContent = postContent.toLowerCase();
  let bestSignal = "None";
  let maxScore = 0;
  let matchedKeywords = [];

  for (const [signalName, keywords] of Object.entries(signalKeywords)) {
    let score = 0;
    const matches = [];
    keywords.forEach(kw => {
      if (lowerContent.includes(kw)) {
        matches.push(kw);
        score += 35; // base contribution per keyword match
      }
    });

    if (score > 0) {
      score = Math.min(score + 15, 100); // add premium bump and cap at 100
      if (score > maxScore) {
        maxScore = score;
        bestSignal = signalName;
        matchedKeywords = matches;
      }
    }
  }

  return {
    detectedSignal: bestSignal,
    signalScore: maxScore,
    signalKeywords: matchedKeywords,
    analysis: bestSignal !== "None"
      ? `Detected ${bestSignal} activity through local heuristics with key phrases: ${matchedKeywords.join(", ")}.`
      : "No significant brand or buying signals detected."
  };
}

/**
 * Generates an AI report for a buyer score analysis.
 * Fallback to dynamic templating if OpenAI key is not set.
 */
async function generateAIReportWithAI(data) {
  const { domainName, brand, companyName, buyerScore, factors, reasonList } = data;

  if (openai) {
    try {
      const prompt = `
You are DomainHunter AI, a senior domain broker and brand consultant.
Generate a comprehensive buyer fit report and tailored outreach messages.

Domain Name: ${domainName}
Brand Prefix: ${brand}
Target Company: ${companyName}
Calculated Buyer Score: ${buyerScore}
Key Positives / Signals: ${JSON.stringify(reasonList)}
Score Factors: ${JSON.stringify(factors)}

Generate a JSON object with:
- reasoning: string (a comprehensive paragraph detailing exactly why this company is an excellent, strong, or moderate buyer for the domain)
- recommendation: string (Choose exactly one: "Excellent buyer.", "Strong buyer.", "Moderate buyer.", "Low buyer.")
- suggestedEmail: string (a highly persuasive, professional cold email outreach template including Subject: and Body. It should highlight mutual benefits, be friendly and non-spammy, mentioning their recent activity)
- suggestedLinkedinMessage: string (a direct, concise LinkedIn connection or InMail request of under 300 characters)
`;
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.warn("⚠️ OpenAI report generation failed, falling back to local templates:", error.message);
    }
  }

  // --- Fallback Template Generator ---
  let recommendation = "Low buyer.";
  if (buyerScore >= 85) recommendation = "Excellent buyer.";
  else if (buyerScore >= 70) recommendation = "Strong buyer.";
  else if (buyerScore >= 50) recommendation = "Moderate buyer.";

  const joinedReasons = reasonList.join(", ");
  const reasoning = `${companyName} shows a Buyer Score of ${buyerScore}/100 for the domain ${domainName}. This is primarily because they operate in highly relevant industries, and show brand similarity with the brand keyword "${brand}". Our analysis detected active buying signals (${joinedReasons}) indicating recent growth, expansion, or rebranding efforts that make this domain a highly strategic acquisition.`;

  // Tailored cold email
  const suggestedEmail = `Subject: Strategic Brand Acquisition: ${domainName}

Hi team,

I noticed the incredible momentum at ${companyName} recently, especially regarding your latest developments in your industry.

In domain investing and brand architecture, securing premium real estate is key to dominating the market. The domain ${domainName} has become available, and given its strong brand alignment with "${brand}" and your current market trajectory, it would serve as an elite brand asset for your products, international expansion, or rebranding initiative.

Securing ${domainName} would protect your brand equity, boost direct-type-in traffic, and supercharge your marketing campaigns.

I would love to explore a friendly, mutually beneficial transfer if you are interested.

Best regards,
[Your Name]
Domain Portfolio Manager`;

  // Concise LinkedIn message
  const suggestedLinkedinMessage = `Hi, noticed your exciting growth at ${companyName}! We recently acquired ${domainName} and given its perfect brand alignment with "${brand}", I wanted to see if your team is exploring premium brand protection or a direct upgrade. Let's connect!`;

  return {
    reasoning,
    recommendation,
    suggestedEmail,
    suggestedLinkedinMessage
  };
}

module.exports = {
  analyzePostWithAI,
  generateAIReportWithAI
};
