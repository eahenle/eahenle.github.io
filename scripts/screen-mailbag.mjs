import { readFileSync } from "node:fs";
import { screenSubmission } from "./mailbag-screen.mjs";

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (!Array.isArray(input?.article_urls) || !input.article_urls.every((url) => typeof url === "string") ||
      !Array.isArray(input.submissions)) {
    throw new Error("Expected article_urls and submissions arrays.");
  }

  const articles = new Set(input.article_urls);
  const screened = input.submissions.map((submission, index) => ({
    row: index + 1,
    ...screenSubmission(submission, articles),
  }));
  process.stdout.write(JSON.stringify(screened, null, 2) + "\n");
} catch {
  process.stderr.write("Provide a JSON object with a trusted article_urls array and a submissions array.\n");
  process.exitCode = 1;
}
