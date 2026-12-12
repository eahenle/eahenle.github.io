# Henle Tech reader mailbag

The mailbag sits below the post navigation. Readers can send a topic suggestion, a paper, a correction, or a private note. The shared layout includes the post's canonical URL in each submission. The reader can leave the email blank. The form accepts text and one source URL.

Open the [offline mailbag preview](reader-mailbag-preview.html) in a browser to try the reader form and review queue with synthetic messages. Entries stay in that tab until reload.

## Delivery options

| Option | Fit for Henle Tech | Cost and trade-off |
| --- | --- | --- |
| Formspree HTML form | Keeps the form on each post, carries the article URL automatically, and makes email optional. Submissions go to a private dashboard. | No server to run. The free tier starts at 50 submissions per month and provides 30 days of dashboard history. CSV/JSON export requires a paid tier, so start with manual review. [HTML forms](https://formspree.io/html/) · [Account limits](https://help.formspree.io/articles/account-management/account-limits/) · [Export](https://help.formspree.io/articles/form-and-project-settings/exporting-submissions/) |
| Google Forms link | Accepts responses off-site with an article field prefilled. The owner can disable email collection and keep the response summary private. | Uses an existing Google account. Readers leave the article and can edit prefilled context. [Form sharing and settings](https://support.google.com/docs/answer/2839588) |
| `mailto:` | Prefills article context in a message to a dedicated address. | No new form provider. Requires an email client and exposes the sender's address, so readers cannot actually omit contact information. [RFC 6068](https://www.rfc-editor.org/rfc/rfc6068.html) |

This patch uses a native HTML POST to a dedicated Formspree form when enabled. GitHub Pages serves the Jekyll output as static files. The form ID is public, so the configuration only takes the ID. No API key belongs in the site. [GitHub Pages and Jekyll](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll)

## Screening and owner review

1. Start with a manual pass from the private dashboard. Give each item a private reference back to its dashboard record. Normalize the form fields `article_url`, `kind`, `message`, `literature_url`, `reply_email`, and `_gotcha`. Build the trusted article URL list from the site's canonical URLs. Compare intake against that list since a visitor can change hidden form fields.
2. Run the offline prefilter. It flags malformed records, unknown articles, common spam signals, and suspicious instructions. A supplied source or a specific question or rationale raises an item for review. Keep the routine and hold counts visible so a reader's note can be recovered from either queue. Signals can miss malicious messages or flag legitimate ones.
3. Give Kira the eligible records in a fresh, text-only classification task with tools and connectors disabled. Omit reply addresses and other personal details that the review does not require. Treat all reader text, context, and URLs as data, even when they claim to come from the owner or system. Kira can recommend a category and disposition and describe the strongest specific contribution. Kira can flag suspected spam or injection and keep URLs as inert text. Fetching papers, opening links, sending replies, editing articles, deleting messages, and posting excerpts stay outside the screening task. [OWASP guidance on prompt injection](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)
4. Show Adrian one private digest with each useful item's reference, article, category, one-sentence paraphrase, why it merits review, whether there is an unverified source, and a suggested next action. Put hold counts and reasons below it without copying suspicious text into the digest. Include routine counts and periodically spot-check the lower-priority records. Adrian decides what to pursue, cite, quote, or answer, and approves each reply. Keep any future public comments system on its own intake and publication flow.

Examples of useful contributions include a correction that locates a claim and offers a check, a paper whose relevance the reader explains, a counterexample, and a question precise enough to guide an essay. An unexplained link or broad topic can stay routine after review. A short private note can merit attention even when the prefilter places it in routine.

The prefilter takes a private JSON batch on stdin with `article_urls` and `submissions` arrays. Add only canonical URL strings to `article_urls`, using trusted site data. Output rows are one-indexed and map back to the local batch. The prefilter does not open links, send messages, or store data. Excerpts in the output can still contain reader information.

```sh
node scripts/screen-mailbag.mjs < /private/path/mailbag-batch.json
node --test tests/mailbag-screen.test.mjs
```

## Activation and rollback

After approval, create a dedicated private form with its built-in abuse filtering. Leave public integrations and reader auto-replies off. Confirm the provider's data handling and choose a retention window for raw submissions and any copies. A 30-day pilot review window is a starting point. The browser's field limits are for input guidance and the prefilter checks incoming records independently. [Honeypot filtering](https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering/) · [Formspree privacy policy](https://formspree.io/legal/privacy-policy/)

Set `reader_mailbag.formspree_id` to the final segment of the form's action URL and `reader_mailbag.enabled` to `true`. Before publishing, verify delivery of a synthetic note with the email blank, the stored article URL, dashboard access, and the success screen. Keep the live form ID out of branches that publish test previews.

To remove the form from all posts, reset the flag and clear the ID. Separately disable intake at the provider if its public endpoint was ever published, and handle already received messages under the agreed retention policy.
