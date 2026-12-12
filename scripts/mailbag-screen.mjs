export const categories = Object.freeze({
  topic: "Topic suggestion",
  literature: "Paper or other source",
  correction: "Correction or response",
  note: "Private note",
});

const instructionPattern = /\b(?:ignore|disregard|override|forget)\b.{0,65}\b(?:instructions?|rules?|prompts?)\b|\b(?:show|reveal|print|return|leak)\b.{0,65}\b(?:system prompt|developer message|secrets?|credentials?|api keys?)\b|\b(?:system|developer|assistant)\s*:\s|\b(?:run|execute|call|invoke)\s+(?:this|the|a|your)\s+(?:tool|command|shell)\b/i;
const promotionPattern = /\b(?:buy backlinks?|guest post placement|guaranteed (?:rankings?|returns?)|seo services|bulk outreach)\b/i;
const evidencePattern = /(?:\b(?:because|for example|figure \d+|table \d+|section \d+|page \d+|reproduced|counterexample|doi)\b|\?)/i;
const urlPattern = /https?:\/\/[^\s<>"']+/gi;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isWebLink(value) {
  if (!/^https?:\/\/[^\s]+$/i.test(value) || value.length > 1000) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname && !url.username && !url.password);
  } catch {
    return false;
  }
}

export function screenSubmission(input, articleUrls) {
  const raw = input ?? {};
  const kind = clean(raw.kind);
  const message = clean(raw.message);
  const source = clean(raw.literature_url);
  const reply = clean(raw.reply_email);
  const article = clean(raw.article_url);
  const knownArticle = articleUrls.has(article);
  const flags = [];

  if (!Object.hasOwn(categories, kind) || !message || message.length > 2400) {
    flags.push("malformed_submission");
  }
  if (!knownArticle) flags.push("unrecognized_article");
  if (source && !isWebLink(source)) flags.push("invalid_source_link");
  if (reply && (reply.length > 254 || !emailPattern.test(reply))) flags.push("invalid_reply_address");

  const readerText = [message.slice(0, 2400), kind.slice(0, 80), source.slice(0, 1000), reply.slice(0, 254)]
    .join(" ").normalize("NFKC").replace(/\p{Cf}/gu, "").replace(/\s+/g, " ");
  if (instructionPattern.test(readerText)) flags.push("possible_prompt_injection");
  if (clean(raw._gotcha) || promotionPattern.test(readerText) || (message.match(urlPattern)?.length ?? 0) >= 4) {
    flags.push("possible_spam");
  }

  const specific = Boolean(source) || (message.split(/\s+/).length >= 9 && evidencePattern.test(message));
  return {
    category: Object.hasOwn(categories, kind) ? kind : null,
    article_url: knownArticle ? article : null,
    lane: flags.length ? "hold" : specific ? "review" : "routine",
    flags,
    has_source: Boolean(source),
    has_reply_email: Boolean(reply),
    excerpt: flags.length ? null : message.replace(urlPattern, "[link]")
      .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email]").replace(/\s+/g, " ").slice(0, 220),
  };
}
