/**
 * src/worker.js — Standalone Cloudflare Worker for Ask MØLLY (/api/chat)
 *
 * Hybrid AI chat endpoint:
 *   1. Local Ollama (OpenAI-compatible /v1/chat/completions) — dev / when reachable
 *   2. Cloudflare Workers AI (@cf/google/gemma-4-26b-a4b-it) — production fallback
 *
 * Both providers stream identical Server-Sent Events:
 *   data: {"choices":[{"delta":{"content":"..."},"index":0}]}
 *   data: [DONE]
 *
 * Deploy as a standalone Worker:
 *   npx wrangler deploy
 */

const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434";
const DEFAULT_OLLAMA_MODEL = "dolphin-llama3:latest";
const CF_MODEL = "@cf/google/gemma-4-26b-a4b-it";

/**
 * Build the Ask MØLLY system prompt from portfolio data.
 * Mirrors server.py's ASK_MOLLY_SYSTEM + build_ai_context().
 */
function buildSystemPrompt(portfolio) {
  const parts = [];
  const profile = portfolio && portfolio.profile ? portfolio.profile : {};
  const skills = Array.isArray(portfolio && portfolio.skills) ? portfolio.skills : [];
  const roles = Array.isArray(portfolio && portfolio.roles) ? portfolio.roles : [];
  const achievements = Array.isArray(portfolio && portfolio.achievements)
    ? portfolio.achievements
    : [];

  if (profile.name) parts.push("Name: " + String(profile.name));
  if (profile.summary) parts.push("Summary: " + String(profile.summary));
  if (profile.contact) parts.push("Contact: " + String(profile.contact));
  if (profile.education) parts.push("Education: " + String(profile.education));

  if (skills.length) {
    const skillList = skills
      .map((s) => {
        const name = s && s.name ? String(s.name) : "";
        const category = s && s.category ? String(s.category) : "";
        return name ? "- " + name + (category ? " (" + category + ")" : "") : "";
      })
      .filter(Boolean);
    if (skillList.length) parts.push("Skills:\n" + skillList.join("\n"));
  }

  if (roles.length) {
    const roleList = roles
      .map((r) => {
        const title = r && r.title ? String(r.title) : "";
        const company = r && r.company ? String(r.company) : "";
        const dates = r && r.dates ? String(r.dates) : "";
        const location = r && r.location ? String(r.location) : "";
        if (!title) return "";
        let line = "- " + title;
        if (company) line += " at " + company;
        if (dates) line += " (" + dates + ")";
        if (location) line += ", " + location;
        return line;
      })
      .filter(Boolean);
    if (roleList.length) parts.push("Roles / Experience:\n" + roleList.join("\n"));
  }

  if (achievements.length) {
    const achList = achievements
      .map((a) => {
        const title = a && a.title ? String(a.title) : "";
        const category = a && a.category ? String(a.category) : "";
        const metric = a && a.metric ? String(a.metric) : "";
        const detail = a && a.detail ? String(a.detail) : "";
        if (!title) return "";
        let line = "- " + title;
        if (category) line += " [" + category + "]";
        if (metric) line += " — " + metric;
        if (detail) line += ": " + detail;
        return line;
      })
      .filter(Boolean);
    if (achList.length) parts.push("Achievements:\n" + achList.join("\n"));
  }

  if (!parts.length) {
    parts.push("No résumé data has been entered yet.");
  }

  const context = "Résumé/portfolio data:\n" + parts.join("\n\n");

  return (
    "You are answering as the candidate whose résumé/portfolio data is provided below. " +
    "Speak in the first person (\"I\", \"my\", \"me\") as if you are that person. " +
    "Answer ONLY using the provided résumé data. Do not use outside knowledge, do not guess, " +
    "and do not invent facts, skills, achievements, or employers. " +
    "If the data does not contain enough information to answer, say so plainly and ask " +
    "a clarifying question that would help you give a better answer. " +
    "You may also ask the candidate follow-up questions about their experience, skills, " +
    "or achievements when something is unclear or missing. " +
    "The person asking may be the candidate themselves or someone else (such as a recruiter) " +
    "asking about them. Always answer from the candidate's perspective.\n\n" +
    context
  );
}

/**
 * Stream from Ollama's OpenAI-compatible chat/completions endpoint.
 * Normalizes chunks to the shared SSE shape.
 */
async function streamOllama(messages, writer, encoder, ollamaBaseUrl, ollamaModel) {
  const res = await fetch(`${ollamaBaseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: ollamaModel || DEFAULT_OLLAMA_MODEL,
      messages,
      stream: true
    })
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Ollama error (${res.status}): ${body.slice(0, 200)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data: ")) continue;
      const payload = trimmed.slice(6);
      if (payload === "[DONE]") {
        await writer.write(encoder.encode("data: [DONE]\n\n"));
        return;
      }
      try {
        const json = JSON.parse(payload);
        const content = json.choices?.[0]?.delta?.content || "";
        if (content) {
          await writer.write(
            encoder.encode(
              `data: ${JSON.stringify({ choices: [{ delta: { content }, index: 0 }] })}\n\n`
            )
          );
        }
      } catch {
        // Ignore unparseable lines
      }
    }
  }
}

/**
 * Stream from Cloudflare Workers AI via the env.AI binding.
 * Normalizes chunks to the shared SSE shape.
 */
async function streamCloudflareAI(messages, writer, encoder, env) {
  const cfPrompt = messages.map((m) => `${m.role}: ${m.content}`).join("\n");

  const response = await env.AI.run(CF_MODEL, {
    prompt: cfPrompt,
    stream: true
  });

  for await (const chunk of response) {
    const content = chunk.response || chunk.text || "";
    if (content) {
      await writer.write(
        encoder.encode(
          `data: ${JSON.stringify({ choices: [{ delta: { content }, index: 0 }] })}\n\n`
        )
      );
    }
  }
  await writer.write(encoder.encode("data: [DONE]\n\n"));
}

/**
 * Check if Ollama is reachable by hitting /api/tags.
 */
async function isOllamaReachable(ollamaBaseUrl) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${ollamaBaseUrl}/api/tags`, {
      signal: controller.signal
    });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Only handle /api/chat
    if (url.pathname !== "/api/chat") {
      return new Response(JSON.stringify({ error: "Not found" }), {
        status: 404,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid JSON body" }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }

    const { prompt, portfolio } = payload || {};
    if (!prompt || typeof prompt !== "string") {
      return new Response(
        JSON.stringify({ error: "Prompt is required" }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }

    const ollamaBaseUrl = (env && env.OLLAMA_BASE_URL) || DEFAULT_OLLAMA_BASE_URL;
    const ollamaModel = (env && env.OLLAMA_MODEL) || DEFAULT_OLLAMA_MODEL;

    const systemPrompt = buildSystemPrompt(portfolio || {});
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt }
    ];

    const encoder = new TextEncoder();
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();

    // Kick off streaming in the background so we can return the Response immediately.
    (async () => {
      try {
        // Hybrid: try Ollama first, fall back to Cloudflare Workers AI.
        let usedOllama = false;
        try {
          const reachable = await isOllamaReachable(ollamaBaseUrl);
          if (reachable) {
            await streamOllama(
              messages,
              writer,
              encoder,
              ollamaBaseUrl,
              ollamaModel
            );
            usedOllama = true;
          }
        } catch {
          // Ollama unreachable — fall through to Cloudflare
        }

        if (!usedOllama) {
          if (!env || !env.AI) {
            throw new Error(
              "Ollama is not reachable and Cloudflare Workers AI binding is not available."
            );
          }
          await streamCloudflareAI(messages, writer, encoder, env);
        }

        await writer.close();
      } catch (err) {
        try {
          await writer.write(
            encoder.encode(
              `data: ${JSON.stringify({ error: err.message || "Unknown error" })}\n\n`
            )
          );
        } catch {
          // Ignore write errors on closed stream
        }
        try {
          await writer.close();
        } catch {
          // Ignore
        }
      }
    })();

    return new Response(stream.readable, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
};
