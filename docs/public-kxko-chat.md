# Public Kxko website chat

The chat widget is loaded by the public website at https://kxko4b.github.io/diagrams/.

## Privacy model

- The visitor transcript exists only in JavaScript memory in that browser tab.
- No transcript is written to localStorage, sessionStorage, cookies, Supabase tables, or Kxko agent memory.
- Refreshing or closing the tab clears the transcript.
- The browser sends the current conversation context to the public Supabase Edge Function.
- The Edge Function fetches only `kxko_info.md` from this repository.
- It forwards the approved information and conversation prompt to Kxko's existing `kxko-ai-assist` gateway using the server-only `KXKO_AGENT_SECRET`.
- Kxko's gateway runs its configured provider fallback order and returns the first successful response. If every configured provider is unavailable, the website chat reports a temporary failure and can be retried later.
- The website chat function does not write transcripts or replies to Supabase and does not log request content. The existing Kxko gateway may record provider-attempt metadata for diagnostics, but not the visitor prompt or reply.
- The AI provider that handles a request receives its content and applies its own data terms and retention policies.
- The chat has no tool calls, no computer access, no filesystem access, and no connection to the owner's local computer or local agent process.
- The owner information file is public. Only put information in it that is approved for public visitors.

The in-memory IP rate limit is best-effort and resets when an Edge Function isolate is recycled.
It is not a substitute for a managed abuse-prevention service.

## Deployment

1. Deploy the Edge Function from the repository root:
   `supabase functions deploy public-kxko-chat --project-ref ggewdpazpeoielbqrcgm`
2. Ensure the existing server-only `KXKO_AGENT_SECRET` is configured in this Supabase project. The public chat function uses it only for its server-to-server call to `kxko-ai-assist`; it is never sent to the browser.
3. No separate Gemini API key or model setting is required. The existing Kxko gateway selects and falls back across its configured providers.
4. Do not put `KXKO_AGENT_SECRET` or any provider API key in website JavaScript, GitHub, or `config.js`.
5. Test the widget on the published GitHub Pages site after deployment.

The public function accepts requests only from the GitHub Pages origin. The function
is intentionally stateless. The public Supabase key in the widget is not a secret.
