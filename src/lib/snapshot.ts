// Turns a rendered page of OUR app into one self-contained HTML file that can be
// hosted anywhere: CSS inlined, Next.js scripts removed, a tiny script added for the form + view counter.

export function extractStylesheetHrefs(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    if (!/rel="stylesheet"/.test(m[0])) continue;
    const href = m[0].match(/href="([^"]+)"/)?.[1];
    if (href) out.push(href);
  }
  return out;
}

const safeJson = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

export function buildSnapshot(opts: { html: string; css: string; apiBase: string; slug: string }): string {
  const { html, css, apiBase, slug } = opts;
  const clientScript = `(function(){var API=${safeJson(apiBase)},SLUG=${safeJson(slug)};
fetch(API+"/api/track",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:SLUG}),keepalive:true});
var f=document.getElementById("contact-form");
if(f)f.addEventListener("submit",function(e){e.preventDefault();var d={slug:SLUG};new FormData(f).forEach(function(v,k){d[k]=v});
fetch(API+"/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}).then(function(r){
f.innerHTML=r.ok?"<p>Thanks! We will get back to you soon.</p>":"<p>Could not send. Please try again.</p>"})});})();`;

  let out = html
    // drop every script except the SEO structured data
    .replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, "")
    // drop link tags (their URLs point to our app, not the new host)
    .replace(/<link\b[^>]*>/g, "");
  // Fonts/images in the CSS use paths like /_next/...; point them back at our app.
  const fixedCss = css.replace(/url\(\s*(["']?)\/_next\//g, `url($1${apiBase}/_next/`);
  out = out.replace("</head>", `<style>${fixedCss.replace(/<\/style/gi, "<\\/style")}</style></head>`);
  out = out.replace("</body>", `<script>${clientScript}</script></body>`);
  return out;
}
