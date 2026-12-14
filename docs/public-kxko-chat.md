# Public Kxko website chat

The chat widget is loaded by the public website at https://kxko4b.github.io/diagrams/.

## Privacy model

- The visitor transcript exists only in JavaScript memory in that browser tab.
- No localStorage, sessionStorage, cookies, Supabase tables, or Kxko agent memory are used.
- Refreshing or closing the tab clears the transcript.
- The browser sends the current conversation context to the public Supabase Edge Function.
- The Edge Function fetches only kxko_info.md from this repository and sends the context plus that approved information to Google Gemini.
- The Edge Function does not write transcripts or replies to Supabase and does not log request content.
- Google Gemini receives the request content to generate the answer; Google's applicable data terms and retention policies still apply.
- The chat has no tool calls, no computer access, no filesystem access, and no connection to the owner's local Kxko agent.
- The owner information file is public. Only put information in it that is approved for public visitors.

The in-memory IP rate limit is best-effort and resets when an Edge Function isolate is recycled.
It is not a substitute for a managed abuse-prevention service.

## Deployment

1. Deploy the Edge Function from the repository root:
   supabase functions deploy public-kxko-chat --project-ref ggewdpazpeoielbqrcgm
2. Set the server-only Gemini API key:
   supabase secrets set GEMINI_API_KEY=YOUR_KEY --project-ref ggewdpazpeoielbqrcgm
3. Optionally select a model:
   supabase secrets set GEMINI_MODEL=gemini-flash-lite-latest --project-ref ggewdpazpeoielbqrcgm
4. Do not put the Gemini API key in website JavaScript, GitHub, or config.js.
5. Test the widget on the published GitHub Pages site after deployment.

The public function accepts requests only from the GitHub Pages origin. The function
is intentionally stateless. The public Supabase key in the widget is not a secret;
the Gemini key remains server-side.
