import { Router, type IRouter, type Request } from "express";
import { getTeacherPublicSite, getCenterPublicSite } from "../data/demo";

/**
 * Server-rendered Open Graph meta tags for the public teacher/center pages.
 *
 * The web app is a static-served SPA, so social crawlers (WhatsApp, Facebook,
 * Twitter) that don't execute JavaScript would only ever see the generic shell
 * meta tags. To give each public page a proper preview, the proxy routes
 * `/teachers/*` and `/centers/*` to this API service. We fetch the real SPA
 * shell (so the app still boots for normal browsers), strip its default
 * title/description/og/twitter tags, and inject entity-specific ones with
 * absolute URLs before returning the HTML.
 */

const SHELL_TTL_MS = 10_000;
let shellCache: { html: string; at: number } | null = null;

async function getShellHtml(): Promise<string> {
  const now = Date.now();
  if (shellCache && now - shellCache.at < SHELL_TTL_MS) {
    return shellCache.html;
  }
  const res = await fetch("http://localhost:80/", {
    headers: { "x-edusaas-shell": "1" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch SPA shell: ${res.status}`);
  }
  const html = await res.text();
  shellCache = { html, at: now };
  return html;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function originFromRequest(req: Request): string {
  const proto =
    (req.headers["x-forwarded-proto"] as string | undefined)
      ?.split(",")[0]
      ?.trim() ||
    req.protocol ||
    "https";
  const host =
    (req.headers["x-forwarded-host"] as string | undefined)
      ?.split(",")[0]
      ?.trim() ||
    req.get("host") ||
    "";
  return `${proto}://${host}`;
}

interface MetaInput {
  title: string;
  description: string;
  image?: string | null;
  url: string;
}

function injectMeta(shell: string, meta: MetaInput): string {
  let html = shell;
  html = html.replace(/<title>[\s\S]*?<\/title>\s*/i, "");
  html = html.replace(
    /<meta[^>]+(?:name|property)=["'](?:description|og:title|og:description|og:image|og:url|og:type|twitter:card|twitter:title|twitter:description|twitter:image)["'][^>]*>\s*/gi,
    "",
  );

  const t = escapeHtml(meta.title);
  const d = escapeHtml(meta.description);
  const u = escapeHtml(meta.url);
  const imageTags = meta.image
    ? `\n    <meta property="og:image" content="${escapeHtml(meta.image)}" />\n    <meta name="twitter:image" content="${escapeHtml(meta.image)}" />`
    : "";

  const block = `<title>${t}</title>
    <meta name="description" content="${d}" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:type" content="profile" />
    <meta property="og:url" content="${u}" />
    <link rel="canonical" href="${u}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${t}" />
    <meta name="twitter:description" content="${d}" />${imageTags}
  </head>`;

  if (html.includes("</head>")) {
    html = html.replace("</head>", block);
  }
  return html;
}

const router: IRouter = Router();

router.get("/teachers/:id", async (req, res, next) => {
  try {
    const shell = await getShellHtml();
    const data = getTeacherPublicSite(req.params.id);
    if (!data) {
      res.type("html").send(shell);
      return;
    }
    const { teacher, center } = data;
    const name = teacher.nameAr || teacher.name;
    const subject = teacher.subjectAr || teacher.subject;
    const description =
      teacher.bioAr ||
      teacher.bio ||
      `صفحة ${name}${subject ? ` لمادة ${subject}` : ""} على منصة EduSaaS.${center ? ` ${center.nameAr || center.name}.` : ""} اكتشف الكورسات والدروس والامتحانات واشترك أونلاين.`;
    const html = injectMeta(shell, {
      title: `${name}${subject ? ` — ${subject}` : ""} | EduSaaS`,
      description,
      image: teacher.coverImage || teacher.avatar,
      url: `${originFromRequest(req)}${req.originalUrl}`,
    });
    res.type("html").send(html);
  } catch (err) {
    req.log.error({ err }, "Failed to render teacher public page");
    next(err);
  }
});

router.get("/centers/:id", async (req, res, next) => {
  try {
    const shell = await getShellHtml();
    const data = getCenterPublicSite(req.params.id);
    if (!data) {
      res.type("html").send(shell);
      return;
    }
    const { center } = data;
    const name = center.nameAr || center.name;
    const city = center.cityAr || center.city;
    const description =
      center.description ||
      `صفحة ${name}${city ? ` في ${city}` : ""} على منصة EduSaaS. تعرّف على المدرّسين والكورسات واشترك أونلاين.`;
    const html = injectMeta(shell, {
      title: `${name} | EduSaaS`,
      description,
      image: center.logo,
      url: `${originFromRequest(req)}${req.originalUrl}`,
    });
    res.type("html").send(html);
  } catch (err) {
    req.log.error({ err }, "Failed to render center public page");
    next(err);
  }
});

// Fallback for bare /teachers, /centers or deeper paths: serve the SPA shell so
// client-side routing can take over.
router.get(/^\/(?:teachers|centers)(?:\/.*)?$/, async (req, res, next) => {
  try {
    const shell = await getShellHtml();
    res.type("html").send(shell);
  } catch (err) {
    next(err);
  }
});

export default router;
