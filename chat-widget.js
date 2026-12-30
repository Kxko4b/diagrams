(() => {
  "use strict";
  const CHAT_ENDPOINT = "https://ggewdpazpeoielbqrcgm.supabase.co/functions/v1/public-kxko-chat";
  const SUPABASE_PUBLIC_KEY = "sb_publishable_RZYBKLqjC9UYLNdqlOKZCA_IFX-5Gvm";
  const MAX_MESSAGE_LENGTH = 1500;
  const MAX_HISTORY_MESSAGES = 12;

  // Memory only: no localStorage, sessionStorage, cookies, or database writes.
  // Each browser tab has an independent transcript; refresh/close clears it.
  const history = [];
  const launcher = document.createElement("button");
  launcher.id = "kxko-chat-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-controls", "kxko-chat-panel");
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = '<span class="kxko-chat-mark" aria-hidden="true">K</span><span>Ask Kxko</span>';

  const panel = document.createElement("section");
  panel.id = "kxko-chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-label", "Chat with Kxko");
  panel.innerHTML = `
    <header class="kxko-chat-head">
      <div class="kxko-chat-logo" aria-hidden="true">K</div>
      <div class="kxko-chat-title"><strong>Kxko assistant</strong><small>Leverframe diagrams · Visitor chat</small></div>
      <button class="kxko-chat-icon-btn" type="button" data-new-chat aria-label="Start a new chat" title="New chat">↻</button>
      <button class="kxko-chat-icon-btn" type="button" data-close-chat aria-label="Close chat">×</button>
    </header>
    <div class="kxko-chat-notice">Private tab session · This website does not save chat transcripts. Replies use Kxko’s configured AI provider fallback. The provider handling a request processes its content. Please don’t share sensitive information.</div>
    <div class="kxko-chat-messages" role="log" aria-live="polite" aria-relevant="additions text"></div>
    <div class="kxko-chat-compose">
      <form>
        <textarea rows="1" maxlength="${MAX_MESSAGE_LENGTH}" aria-label="Your message" placeholder="Ask about diagrams, requests, prices, or website help…" required></textarea>
        <button class="kxko-chat-send" type="submit">Send</button>
      </form>
      <p class="kxko-chat-foot">Website questions · English or German · Enter to send · Shift + Enter for a new line</p>
    </div>`;
  document.body.append(launcher, panel);

  const messages = panel.querySelector(".kxko-chat-messages");
  const form = panel.querySelector("form");
  const input = panel.querySelector("textarea");
  const sendButton = panel.querySelector(".kxko-chat-send");
  const closeButton = panel.querySelector("[data-close-chat]");
  const newButton = panel.querySelector("[data-new-chat]");
  let pending = false;
  let typingNode = null;

  function addMessage(role, text) {
    const node = document.createElement("div");
    node.className = "kxko-chat-message " + role;
    node.textContent = text;
    messages.append(node);
    messages.scrollTop = messages.scrollHeight;
    return node;
  }
  function welcome() {
    addMessage("assistant", "Hello! I'm Kxko, the website assistant. I can help in English or German with diagram services, prices, examples, and exactly how to submit or check a request.");
  }
  function openChat() {
    panel.classList.add("is-open");
    launcher.setAttribute("aria-expanded", "true");
    input.focus();
  }
  function closeChat() {
    panel.classList.remove("is-open");
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }
  function clearChat() {
    history.length = 0;
    messages.replaceChildren();
    welcome();
    input.focus();
  }
  function setPending(value) {
    pending = value;
    sendButton.disabled = value;
    input.disabled = value;
    newButton.disabled = value;
    if (value) {
      typingNode = addMessage("typing", "Kxko is thinking…");
      typingNode.className = "kxko-chat-typing";
    } else if (typingNode) {
      typingNode.remove();
      typingNode = null;
    }
  }

  launcher.addEventListener("click", openChat);
  closeButton.addEventListener("click", closeChat);
  newButton.addEventListener("click", clearChat);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("is-open")) closeChat();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 128) + "px";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (pending) return;
    const message = input.value.trim();
    if (!message) return;
    if (message.length > MAX_MESSAGE_LENGTH) {
      addMessage("system", "That message is too long. Please keep it under 1,500 characters.");
      return;
    }
    addMessage("user", message);
    history.push({ role: "user", text: message });
    input.value = "";
    input.style.height = "auto";
    setPending(true);
    try {
      const response = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLIC_KEY },
        body: JSON.stringify({ messages: (() => { const recent = history.slice(-MAX_HISTORY_MESSAGES); if (recent[0]?.role === "assistant") recent.shift(); return recent; })() }),
        cache: "no-store",
        credentials: "omit"
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = payload?.error === "chat_not_configured"
          ? "Kxko’s chat service is not configured yet. Please try again later."
          : payload?.error === "rate_limited"
            ? "A lot of messages have been sent recently. Please wait a moment and try again."
            : payload?.error === "provider_rate_limited"
              ? (payload?.quota_remaining === 0
                  ? "Kxko has temporarily reached the AI provider's free daily request limit. The limit resets at 00:00 UTC. Please try again after it resets."
                  : "The AI provider is temporarily rate-limiting requests. This isn't caused by your message. Please try again later.")
              : "I couldn't get a reply just now. Please try again in a little while.";
        throw new Error(error);
      }
      const reply = typeof payload.reply === "string" ? payload.reply.trim() : "";
      if (!reply) throw new Error("Kxko returned an empty reply. Please try again.");
      history.push({ role: "assistant", text: reply });
      addMessage("assistant", reply);
    } catch (error) {
      history.pop();
      addMessage("system", error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
      input.focus();
    }
  });
  welcome();
})();