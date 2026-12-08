import { Article } from "@/types/article";
import { AIProvider } from "./provider";
import { ResearchResult } from "./researcher";
import { getHumanizerSystemGuidelines } from "./humanizer";
import { enforceTitleLengthWithAI, TITLE_MAX_CHARS, TITLE_MIN_CHARS } from "./title-utils";
import { sanitizeEditorialHtml } from "@/lib/sanitize";
import { slugify, calculateReadingTime } from "@/lib/utils";

/**
 * Extracts a JSON object reliably from raw LLM text, fenced blocks, or mixed responses.
 */
export function extractJsonFromOutput(output: string): any {
  if (!output || typeof output !== "string") {
    throw new Error("Empty response received from AI provider.");
  }

  try {
    return JSON.parse(output.trim());
  } catch {}

  const fenceMatch = output.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {}
  }

  const firstBrace = output.indexOf("{");
  const lastBrace = output.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const candidate = output.substring(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(candidate);
    } catch {}
  }

  throw new Error("Unable to extract valid JSON object from AI output.");
}

export interface EditorialBlueprint {
  title: string;
  latinSlug: string;
  category: string;
  narrativeAngle: string;
  openingHookType: string;
  reasoning: string;
  sectionPlan: Array<{
    heading: string;
    purpose: string;
    recommendedElements: string[];
  }>;
  avoidedPatterns: string[];
  includeCode: boolean;
  includeTable: boolean;
  includeChecklist: boolean;
}

export interface BrainGeneratedArticle {
  title: string;
  latinSlug: string;
  excerpt: string;
  metaDescription: string;
  category: string;
  readTime: string;
  body: string;
  tags: string[];
  blueprint: EditorialBlueprint;
}

/**
 * Summarizes the structural layout of recent published posts so the AI Brain
 * actively avoids repeating the same format twice in a row.
 */
export function summarizeRecentStructures(articles: Article[], limit = 5): string {
  const recent = articles.slice(0, limit);
  if (recent.length === 0) {
    return "No previous posts yet. Full creative freedom.";
  }

  return recent
    .map((a, idx) => {
      const headings = Array.from(a.body.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi))
        .map((m) => m[1].replace(/<[^>]*>/g, "").trim())
        .slice(0, 5);
      const hasTable = /<table\b/i.test(a.body);
      const hasCode = /<pre\b/i.test(a.body);
      const hasChecklist = /\[OK\]|taskList|checklist/i.test(a.body);
      const hasQuote = /<blockquote\b/i.test(a.body);

      return `${idx + 1}. "${a.title}" (${a.category}) -> Headings: [${headings.join(" | ")}] | Elements: ${[
        hasTable ? "table" : "",
        hasCode ? "code" : "",
        hasChecklist ? "checklist" : "",
        hasQuote ? "blockquote" : "",
      ]
        .filter(Boolean)
        .join(", ") || "prose-only"}`;
    })
    .join("\n");
}

/**
 * STAGE 1: Structural Memory & Narrative Planner Brain
 * Analyzes the topic + recent posts and invents a custom narrative arc without any static template.
 */
export async function planEditorialArchitecture(options: {
  topic: string;
  research: ResearchResult;
  recentArticles: Article[];
  provider: AIProvider;
  language?: "bn" | "en";
}): Promise<EditorialBlueprint> {
  const { topic, research, recentArticles, provider, language = "bn" } = options;
  const recentDigest = summarizeRecentStructures(recentArticles, 5);

  const systemPrompt = `You are the Lead Editorial Architect (Own-Brain Strategist) for Onnesha.
Your superpower is structural originality: you NEVER copy a fixed cookie-cutter blog template.
You read the topic, research facts, and recent articles' layouts, then invent a bespoke narrative structure tailored solely to what makes THIS story compelling to human readers.`;

  const plannerPrompt =
    language === "bn"
      ? `TOPIC: "${topic}"

RESEARCH SUMMARY:
${research.summary}
KEY FINDINGS: ${research.keyFindings.slice(0, 6).join(" | ")}

RECENT PUBLISHED POST STRUCTURES (DO NOT REPEAT THESE PATTERNS):
${recentDigest}

TASK:
Design an original, bespoke editorial blueprint in Bangla (with clean English tech terms only when natural).
- Decide freely: What narrative arc fits THIS topic best? (e.g., investigative story, myth-busting breakdown, contrarian opinion essay, practical field notes, founder/engineer lens, Q&A analysis, comparative decision guide, or crisp deep dive).
- Decide honestly whether code blocks, tables, or checklists genuinely belong here. If the topic is conceptual, news-driven, or story-driven, set includeCode/includeTable/includeChecklist to false!
- Craft a punchy Bangla title strictly between ${TITLE_MIN_CHARS} and ${TITLE_MAX_CHARS} characters (including spaces).

Return STRICT JSON only:
{
  "title": "৫০ থেকে ৬০ অক্ষরের মধ্যে আকর্ষণীয় বাংলা শিরোনাম",
  "latinSlug": "clean-english-seo-slug",
  "category": "Coding & Tech | AI & Prompts | UX Design | Web Development",
  "narrativeAngle": "এই আর্টিকেলের নিজস্ব গল্প ও বলার ভঙ্গি",
  "openingHookType": "যেভাবে শুরু হবে (e.g., surprising stat, real production incident, bold question, crisp thesis)",
  "reasoning": "কেন এই ফরম্যাটটি বেছে নেওয়া হলো এবং কীভাবে এটি আগের পোস্টগুলো থেকে আলাদা",
  "sectionPlan": [
    { "heading": "স্বাভাবিক ও আকর্ষণীয় বাংলা শিরোনাম", "purpose": "এই অংশে পাঠক কী পাবে", "recommendedElements": ["prose", "callout"] }
  ],
  "avoidedPatterns": ["কোন একঘেয়ে প্যাটার্ন এড়িয়ে চলা হয়েছে"],
  "includeCode": false,
  "includeTable": false,
  "includeChecklist": false
}`
      : `TOPIC: "${topic}"

RESEARCH SUMMARY:
${research.summary}
KEY FINDINGS: ${research.keyFindings.slice(0, 6).join(" | ")}

RECENT PUBLISHED POST STRUCTURES (DO NOT REPEAT THESE PATTERNS):
${recentDigest}

TASK:
Invent an original editorial blueprint for this specific topic. Zero static templates.
Only include code blocks, tables, or checklists if they genuinely elevate this topic.
Title MUST be strictly ${TITLE_MIN_CHARS}-${TITLE_MAX_CHARS} characters.

Return STRICT JSON only:
{
  "title": "50 to 60 char compelling headline",
  "latinSlug": "clean-english-seo-slug",
  "category": "Coding & Tech | AI & Prompts | UX Design | Web Development",
  "narrativeAngle": "unique storytelling angle",
  "openingHookType": "how the opening hooks the reader",
  "reasoning": "why this custom format fits best and avoids repeating recent posts",
  "sectionPlan": [
    { "heading": "Natural Section Heading", "purpose": "Reader value", "recommendedElements": ["prose", "blockquote"] }
  ],
  "avoidedPatterns": ["cookie-cutter habits avoided"],
  "includeCode": false,
  "includeTable": false,
  "includeChecklist": false
}`;

  const raw = await provider.generateText(plannerPrompt, systemPrompt);
  const parsed = extractJsonFromOutput(raw);

  const safeTitle = await enforceTitleLengthWithAI(
    parsed.title || topic,
    topic,
    provider,
    language
  );

  return {
    title: safeTitle,
    latinSlug: parsed.latinSlug ? slugify(parsed.latinSlug) : slugify(topic),
    category: parsed.category || "Coding & Tech",
    narrativeAngle: parsed.narrativeAngle || "Adaptive editorial deep dive",
    openingHookType: parsed.openingHookType || "Direct insight opening",
    reasoning: parsed.reasoning || "Tailored dynamically to topic intent",
    sectionPlan: Array.isArray(parsed.sectionPlan) && parsed.sectionPlan.length > 0
      ? parsed.sectionPlan
      : [
          { heading: topic, purpose: "Core insight", recommendedElements: ["prose"] },
        ],
    avoidedPatterns: Array.isArray(parsed.avoidedPatterns) ? parsed.avoidedPatterns : [],
    includeCode: Boolean(parsed.includeCode),
    includeTable: Boolean(parsed.includeTable),
    includeChecklist: Boolean(parsed.includeChecklist),
  };
}

/**
 * STAGE 2: Bespoke Writer & Freeform Formatter
 * Writes the full HTML article strictly adhering to the bespoke blueprint (no static scaffold).
 */
export async function writeBespokeFormattedArticle(options: {
  topic: string;
  blueprint: EditorialBlueprint;
  research: ResearchResult;
  internalLinks: { title: string; slug: string }[];
  targetWordCount: number;
  provider: AIProvider;
  language?: "bn" | "en";
}): Promise<BrainGeneratedArticle> {
  const {
    topic,
    blueprint,
    research,
    internalLinks,
    targetWordCount,
    provider,
    language = "bn",
  } = options;

  const humanizerRules = getHumanizerSystemGuidelines(language);
  const internalLinksPrompt =
    internalLinks.length > 0
      ? `Naturally weave 1-2 internal links if relevant:\n${internalLinks
          .map((l) => `- [${l.title}](/blog/${l.slug})`)
          .join("\n")}`
      : "";

  const visualVocabulary = `AVAILABLE OPTIONAL VISUAL BLOCKS (Use ONLY the ones that fit your narrative; NEVER force unused blocks):
- Lead/Insight Callout: <div class="my-6 p-5 sm:p-6 rounded-2xl bg-lime-50 border-l-4 border-lime-500 shadow-sm text-slate-800 text-lg font-medium leading-relaxed">...</div>
- Pull Quote: <blockquote class="border-l-4 border-lime-500 pl-6 italic text-slate-800 my-7 py-3 bg-lime-50/60 rounded-r-2xl font-medium">...</blockquote>
- Section Headings: <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-10 mb-4 tracking-tight">...</h2> and <h3 class="text-xl font-bold text-slate-800 mt-6 mb-2">...</h3>
- Body Paragraphs: <p class="text-slate-700 text-base sm:text-lg leading-relaxed mb-4">...</p>
- Lists: <ul class="space-y-2 my-4 list-disc list-inside text-slate-700 text-base sm:text-lg">...</ul> or <ol class="space-y-2 my-4 list-decimal list-inside text-slate-700 text-base sm:text-lg">...</ol>
${blueprint.includeCode ? `- Code Block (since blueprint requested it): <pre class="bg-slate-900 border border-slate-800 rounded-2xl p-5 font-mono text-xs text-lime-300 overflow-x-auto my-6"><code>...</code></pre>` : "- Do NOT force <pre><code> blocks unless genuinely necessary."}
${blueprint.includeTable ? `- Light-mode Comparison Table (since blueprint requested it): <div class="overflow-x-auto my-8 rounded-2xl border border-slate-200/90 bg-white shadow-sm"><table class="min-w-full border-collapse text-left text-sm text-slate-700">...</table></div>` : "- Do NOT insert a benchmark/comparison table unless the narrative truly compares options."}
${blueprint.includeChecklist ? `- Task Checklist: <ul data-type="taskList" class="space-y-2 my-5 bg-slate-50 border border-slate-200 rounded-2xl p-5"><li data-type="taskItem" data-checked="true">...</li></ul>` : "- Do NOT append a generic deployment checklist."}`;

  const writerPrompt =
    language === "bn"
      ? `Write a comprehensive (~${targetWordCount} words), deeply engaging, completely natural **Bangla (বাংলা)** blog post for Onnesha.

TOPIC: "${topic}"
CHOSEN TITLE (${blueprint.title.length} chars): "${blueprint.title}"
NARRATIVE ANGLE: ${blueprint.narrativeAngle}
OPENING HOOK: ${blueprint.openingHookType}

CUSTOM SECTION PLAN (Follow this organic structure, NOT a robotic template):
${blueprint.sectionPlan
  .map((s, i) => `${i + 1}. ${s.heading} — ${s.purpose} [${s.recommendedElements.join(", ")}]`)
  .join("\n")}

${humanizerRules}

${visualVocabulary}

VERIFIED RESEARCH CONTEXT:
- Summary: ${research.summary}
- Key Findings: ${research.keyFindings.join(" | ")}
- Verified Facts: ${research.verifiedFacts.join(" | ")}
${internalLinksPrompt}

IMPORTANT RULES:
- Do NOT include an <h1> inside "body" (the page already renders the article title as <h1>).
- Do NOT include a "তথ্যসূত্র" / "References" / "Citations" section inside "body" (citations are displayed in the structured drawer).
- Keep the tone authentic, insightful, varied in sentence cadence, and human. Avoid em-dashes (—) and AI clichés.
- Keep "title" strictly between ${TITLE_MIN_CHARS} and ${TITLE_MAX_CHARS} characters.

Return STRICT JSON:
{
  "title": "${blueprint.title}",
  "excerpt": "বাংলায় পাঠক-আকর্ষক সংক্ষিপ্ত বিবরণ (140-160 chars)",
  "metaDescription": "এসইও মেটা ডেসক্রিপশন বাংলায় (140-155 chars)",
  "readTime": "৭ মিনিট পড়ার সময়",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "body": "<p>...</p>..."
}`
      : `Write an engaging (~${targetWordCount} words) technical editorial post for Onnesha.
TOPIC: "${topic}"
TITLE: "${blueprint.title}"
NARRATIVE ANGLE: ${blueprint.narrativeAngle}
CUSTOM SECTION PLAN:
${blueprint.sectionPlan
  .map((s, i) => `${i + 1}. ${s.heading} — ${s.purpose} [${s.recommendedElements.join(", ")}]`)
  .join("\n")}
${humanizerRules}
${visualVocabulary}
RESEARCH: ${research.summary} | ${research.keyFindings.join(" | ")}
${internalLinksPrompt}
Return STRICT JSON with keys: title, excerpt, metaDescription, readTime, tags, body. Keep title ${TITLE_MIN_CHARS}-${TITLE_MAX_CHARS} chars and do not include <h1> or References inside body.`;

  const raw = await provider.generateText(writerPrompt);
  const parsed = extractJsonFromOutput(raw);

  const rawBody = typeof parsed.body === "string" && parsed.body.trim()
    ? parsed.body
    : `<p>${research.summary}</p>`;

  const cleanBody = sanitizeEditorialHtml(
    rawBody
      .replace(/<h1[^>]*>[\s\S]*?<\/h1>/i, "")
      .replace(
        /<(?:h[1-6]|section|div)[^>]*>[\s\S]*?(?:তথ্যসূত্র|External Citations|Verified Multi-Page Citations|Verified External Citations|যাচাইকৃত রেফারেন্স|সাইটেশন)[\s\S]*$/i,
        ""
      )
      .trim()
  );

  const finalTitle = await enforceTitleLengthWithAI(
    parsed.title || blueprint.title,
    topic,
    provider,
    language
  );

  return {
    title: finalTitle,
    latinSlug: blueprint.latinSlug || slugify(finalTitle),
    excerpt: (parsed.excerpt || research.summary).slice(0, 165),
    metaDescription: (parsed.metaDescription || parsed.excerpt || research.summary).slice(0, 155),
    category: blueprint.category || "Coding & Tech",
    readTime: parsed.readTime || calculateReadingTime(cleanBody),
    body: cleanBody,
    tags:
      Array.isArray(parsed.tags) && parsed.tags.length > 0
        ? parsed.tags
        : research.suggestedKeywords.slice(0, 4),
    blueprint: { ...blueprint, title: finalTitle },
  };
}

/**
 * STAGE 3: Self-Critique & Editorial Polish Brain
 * Reviews the generated HTML for cookie-cutter phrasing, weak rhythm, or awkward markup.
 */
export async function selfCritiqueAndRefineBrain(options: {
  article: BrainGeneratedArticle;
  provider: AIProvider;
  language?: "bn" | "en";
}): Promise<BrainGeneratedArticle> {
  const { article, provider, language = "bn" } = options;

  const critiquePrompt =
    language === "bn"
      ? `You are a sharp Senior Managing Editor reviewing a draft before staging it for publication.
TITLE (${article.title.length} chars): "${article.title}"
NARRATIVE ANGLE: ${article.blueprint.narrativeAngle}

DRAFT HTML:
${article.body}

REVIEW CHECKLIST:
1. Does the opening hook immediately grab attention without generic AI clichés ("বর্তমান ডিজিটাল যুগে", "অবিস্মরণীয় পরিবর্তন", etc.)? If weak, sharpen the opening.
2. Are transitions between sections natural and non-repetitive?
3. Are HTML tags clean, valid, and styled using light-mode Tailwind classes (never dark/black tables)?
4. Keep the title strictly between ${TITLE_MIN_CHARS} and ${TITLE_MAX_CHARS} characters.

Return STRICT JSON:
{
  "title": "${article.title}",
  "improvedBody": "the refined HTML body (preserving full depth and length)",
  "editorialNotes": "1-sentence summary of what you refined"
}`
      : `Review and refine this draft for flow, editorial authority, clean Tailwind HTML, and non-repetitive structure. Keep title ${TITLE_MIN_CHARS}-${TITLE_MAX_CHARS} chars. Return STRICT JSON: { "title": "...", "improvedBody": "...", "editorialNotes": "..." }.\n\nTITLE: "${article.title}"\nBODY:\n${article.body}`;

  try {
    const raw = await provider.generateText(critiquePrompt);
    const parsed = extractJsonFromOutput(raw);
    const refinedTitle = await enforceTitleLengthWithAI(
      parsed.title || article.title,
      article.title,
      provider,
      language
    );
    const refinedBody =
      typeof parsed.improvedBody === "string" && parsed.improvedBody.length > article.body.length * 0.65
        ? sanitizeEditorialHtml(parsed.improvedBody)
        : article.body;

    return {
      ...article,
      title: refinedTitle,
      body: refinedBody,
    };
  } catch (err) {
    console.warn("Self-critique pass skipped (keeping Stage 2 draft):", err);
    return article;
  }
}

export type InlineAiOperation =
  | "polish"
  | "condense"
  | "expand"
  | "reformat-callout"
  | "reformat-table"
  | "write-section"
  | "reformat-full-post"
  | "fit-title";

/**
 * Powers ClickUp-style inline AI actions inside /blog/[slug] and Dashboard Doc Editor.
 */
export async function runInlineBlockAiAction(options: {
  operation: InlineAiOperation;
  selectedText?: string;
  fullBodyHtml?: string;
  title?: string;
  topic?: string;
  instruction?: string;
  provider?: AIProvider | null;
  language?: "bn" | "en";
}): Promise<{ resultText: string; updatedTitle?: string; note: string }> {
  const {
    operation,
    selectedText = "",
    fullBodyHtml = "",
    title = "",
    topic = "",
    instruction = "",
    provider,
    language = "bn",
  } = options;

  if (operation === "fit-title") {
    const fitted = await enforceTitleLengthWithAI(
      title || topic || selectedText,
      topic || title,
      provider,
      language
    );
    return {
      resultText: fitted,
      updatedTitle: fitted,
      note: `Title adjusted to ${fitted.length} characters (${TITLE_MIN_CHARS}–${TITLE_MAX_CHARS} target).`,
    };
  }

  const source = selectedText.trim() || fullBodyHtml.trim() || topic.trim() || title.trim();

  if (provider) {
    const isBangla = language === "bn" || /[\u0980-\u09FF]/.test(source + title);
    const actionInstructions: Record<Exclude<InlineAiOperation, "fit-title">, string> = {
      polish: "Refine clarity, natural voice, and rhythm without losing meaning. Return clean HTML fragment.",
      condense: "Make this tighter and punchier (~40% shorter) while keeping all concrete facts. Return clean HTML fragment.",
      expand: "Expand this with concrete depth, practical insight, and real engineering context. Return clean HTML fragment.",
      "reformat-callout":
        'Transform this text into a crisp Onnesha highlight callout block: <div class="my-6 p-5 sm:p-6 rounded-2xl bg-lime-50 border-l-4 border-lime-500 shadow-sm text-slate-800 text-base sm:text-lg font-medium leading-relaxed">...</div>.',
      "reformat-table":
        'Organize the points into a clean, light-mode comparison table (<div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 bg-white shadow-sm"><table class="min-w-full border-collapse text-left text-sm text-slate-700">...</table></div>).',
      "write-section":
        `Write a compelling new blog section matching the surrounding article's voice and topic ("${title || topic}"). User instruction: "${instruction || "Add a practical, insightful section"}". Return clean HTML fragment (e.g. <h2> + <p>/<ul>).`,
      "reformat-full-post":
        `Re-architect and format this entire blog post using your own editorial brain (zero static template). Choose a fresh layout structure that genuinely suits this content, use clean light-mode Tailwind components, and ensure the title is strictly ${TITLE_MIN_CHARS}-${TITLE_MAX_CHARS} characters. Return JSON: { "title": "...", "html": "..." }.`,
    };

    const prompt = `You are Onnesha's Inline Editorial AI Brain.
Language preference: ${isBangla ? "Fluent, natural Bangla (বাংলা) with standard English tech terms where helpful" : "Fluent editorial English"}.
Article Title: "${title}"
User Instruction: "${instruction || "None"}"

TASK: ${actionInstructions[operation]}

INPUT CONTENT:
${source}

${
  operation === "reformat-full-post"
    ? 'Return STRICT JSON: { "title": "...", "html": "..." }'
    : "Return ONLY the clean HTML fragment (no markdown fences, no commentary)."
}`;

    try {
      const raw = await provider.generateText(prompt, undefined, {
        fast: operation !== "reformat-full-post",
      });
      if (operation === "reformat-full-post") {
        const parsed = extractJsonFromOutput(raw);
        const updatedTitle = await enforceTitleLengthWithAI(
          parsed.title || title,
          topic || title,
          provider,
          isBangla ? "bn" : "en"
        );
        return {
          resultText: sanitizeEditorialHtml(parsed.html || source),
          updatedTitle,
          note: "Full post reformatted by AI Editorial Brain.",
        };
      }

      const cleanedHtml = sanitizeEditorialHtml(
        raw.replace(/```(?:html)?\s*([\s\S]*?)\s*```/gi, "$1").trim()
      );
      return {
        resultText: cleanedHtml,
        note: `Applied inline AI "${operation}" via ${provider.name}.`,
      };
    } catch (err) {
      console.warn(`Inline AI action (${operation}) fallback used:`, err);
    }
  }

  // Graceful offline/no-key formatting fallback
  if (operation === "reformat-callout") {
    return {
      resultText: sanitizeEditorialHtml(
        `<div class="my-6 p-5 sm:p-6 rounded-2xl bg-lime-50 border-l-4 border-lime-500 shadow-sm text-slate-800 text-base sm:text-lg font-medium leading-relaxed">${source}</div>`
      ),
      note: "Formatted as Onnesha Callout Card (offline fallback).",
    };
  }

  if (operation === "write-section") {
    return {
      resultText: `<h2 class="text-2xl font-extrabold text-slate-900 mt-8 mb-3">${instruction || "Key Takeaway"}</h2><p class="text-slate-700 leading-relaxed mb-4">Configure an AI provider key in .env.local to expand this section dynamically with live reasoning.</p>`,
      note: "Inserted structured section scaffold (no live AI key configured).",
    };
  }

  return {
    resultText: source,
    note: "No live AI provider key active; kept existing content.",
  };
}
