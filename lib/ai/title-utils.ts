import { AIProvider } from "./provider";

export const TITLE_MIN_CHARS = 50;
export const TITLE_MAX_CHARS = 60;

/**
 * Counts normalized character length of a blog title.
 */
export function countTitleChars(title: string): number {
  return title.trim().replace(/\s+/g, " ").length;
}

/**
 * Returns true when the normalized title length is strictly within [50, 60].
 */
export function isTitleInRange(
  title: string,
  min: number = TITLE_MIN_CHARS,
  max: number = TITLE_MAX_CHARS
): boolean {
  const len = countTitleChars(title);
  return len >= min && len <= max;
}

/**
 * Cleanly trims a title at a word boundary when over `max` characters,
 * avoiding chopped words or dangling punctuation.
 */
export function clampTitleSafely(
  rawTitle: string,
  min: number = TITLE_MIN_CHARS,
  max: number = TITLE_MAX_CHARS
): string {
  const clean = rawTitle.trim().replace(/\s+/g, " ").replace(/^["'“”]+|["'“”]+$/g, "");
  if (clean.length <= max && clean.length >= min) {
    return clean;
  }

  if (clean.length > max) {
    const slice = clean.slice(0, max + 1);
    const lastSpace = slice.lastIndexOf(" ");
    let candidate = (lastSpace >= Math.floor(min * 0.7) ? slice.slice(0, lastSpace) : clean.slice(0, max))
      .replace(/[\s,:\-—–|।.]+$/, "")
      .trim();

    const cleanTail = candidate
      .replace(/\s+(?:and|or|for|with|in|of|to|the|a|an|ও|এবং|বা|থেকে|দিয়ে)$/i, "")
      .trim();
    if (cleanTail.length >= min && cleanTail.length <= max) {
      candidate = cleanTail;
    }

    if (candidate.length >= min && candidate.length <= max) {
      return candidate;
    }

    // If trimming at space pulled slightly under min, return the cleanest boundary-trimmed string <= max.
    return candidate || clean.slice(0, max).trim();
  }

  // If shorter than min, enrich gracefully so result falls strictly within [min, max]
  const isBangla = /[\u0980-\u09FF]/.test(clean);
  const extensions = isBangla
    ? [
        ": আধুনিক প্রোডাকশন আর্কিটেকচার গাইড",
        ": আধুনিক প্রোডাকশন আর্কিটেকচার ও বাস্তব গাইড",
        ": ২০২৬ সালের পূর্ণাঙ্গ প্রোডাকশন গাইড",
        ": সম্পূর্ণ কারিগরি বিশ্লেষণ ও কৌশল",
        ": সম্পূর্ণ প্রযুক্তিগত গাইড ও বিশ্লেষণ",
        ": বাস্তব প্রোডাকশন আর্কিটেকচার গাইড",
        ": সম্পূর্ণ কারিগরি বিশ্লেষণ ও গাইড",
        ": ২০২৬ প্রোডাকশন আর্কিটেকচার গাইড",
        ": সম্পূর্ণ প্রযুক্তিগত গাইড",
        ": ২০২৬ প্রোডাকশন গাইড",
      ]
    : [
        ": Architecture & Production Scaling Guide",
        ": Practical Patterns for Modern Production",
        ": Complete Production Engineering Guide",
        ": Real-World Architecture & Field Guide",
        ": Architecture, Tradeoffs & Field Guide",
        ": Complete Engineering Guide for 2026",
        ": Complete Engineering Deep Dive",
        ": Practical Production Field Guide",
      ];

  for (const suffix of extensions) {
    const combined = `${clean}${suffix}`.replace(/\s+/g, " ").trim();
    if (combined.length >= min && combined.length <= max) {
      return combined;
    }
  }

  for (const suffix of extensions) {
    const combined = `${clean}${suffix}`.replace(/\s+/g, " ").trim();
    if (combined.length > max) {
      const slice = combined.slice(0, max + 1);
      const lastSpace = slice.lastIndexOf(" ");
      if (lastSpace >= min) {
        const trimmed = slice
          .slice(0, lastSpace)
          .replace(/[\s,:\-—–|।.]+$/, "")
          .replace(/\s+(?:and|or|for|with|in|of|to|the|a|an|ও|এবং|বা|থেকে|দিয়ে)$/i, "")
          .trim();
        if (trimmed.length >= min && trimmed.length <= max) {
          return trimmed;
        }
      }
    }
  }

  return clean;
}

/**
 * Enforces the 50–60 character constraint on AI-generated titles.
 * Uses the active AI provider to rewrite out-of-range titles naturally before falling back to boundary clamping.
 */
export async function enforceTitleLengthWithAI(
  title: string,
  topicContext: string,
  provider?: AIProvider | null,
  language: "bn" | "en" = "bn",
  min: number = TITLE_MIN_CHARS,
  max: number = TITLE_MAX_CHARS
): Promise<string> {
  let current = title.trim().replace(/\s+/g, " ").replace(/^["'“”]+|["'“”]+$/g, "");
  if (isTitleInRange(current, min, max)) {
    return current;
  }

  if (provider) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const currentLen = countTitleChars(current);
      const isBangla = language === "bn";
      const prompt = isBangla
        ? `Rewrite this blog post headline so its EXACT character count (including spaces) is strictly between ${min} and ${max} characters.
Current headline (${currentLen} chars): "${current}"
Topic context: "${topicContext}"

Rules:
- Language: Natural, punchy Bangla (with standard English tech terms only if helpful).
- MUST be at least ${min} characters and at most ${max} characters (target ~55 chars).
- Do not use quotes, labels, or markdown. Return ONLY the single headline string.`
        : `Rewrite this blog post headline so its EXACT character count (including spaces) is strictly between ${min} and ${max} characters.
Current headline (${currentLen} chars): "${current}"
Topic context: "${topicContext}"

Rules:
- Compelling, authentic technical editorial tone.
- MUST be at least ${min} characters and at most ${max} characters (target ~55 chars).
- Do not use quotes, labels, or markdown. Return ONLY the single headline string.`;

      try {
        const rewritten = (await provider.generateText(prompt, undefined, { fast: true }))
          .replace(/```[\s\S]*?```/g, "")
          .replace(/^["'“”]+|["'“”]+$/g, "")
          .split("\n")[0]
          .trim()
          .replace(/\s+/g, " ");

        if (rewritten) {
          current = rewritten;
          if (isTitleInRange(current, min, max)) {
            return current;
          }
        }
      } catch (err) {
        console.warn(`Title length AI rewrite attempt ${attempt} failed:`, err);
        break;
      }
    }
  }

  return clampTitleSafely(current, min, max);
}
