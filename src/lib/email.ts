// Sends via Resend's REST API (no SDK needed). Without a key we just log, so dev works offline.
export async function sendContactEmail(opts: { to: string; fromName: string; replyTo: string; message: string; siteName: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email disabled] to=${opts.to} from=${opts.fromName}: ${opts.message}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "SiteSpark <onboarding@resend.dev>",
      to: opts.to,
      reply_to: opts.replyTo,
      subject: `New message from your ${opts.siteName} website`,
      text: `From: ${opts.fromName} <${opts.replyTo}>\n\n${opts.message}`,
    }),
  });
  if (!res.ok) throw new Error(`Email provider error ${res.status}`);
}
