import { validateSafeUrl } from "./ssrf.ts";
import { stripHtmlTags, isKnownSyntheticOrTestUrl } from "./safety-news-utils.ts";

export { isKnownSyntheticOrTestUrl };

export type EvidenceVerificationStatus =
  | "VERIFIED"
  | "BROKEN_LINK_404"
  | "SOFT_404"
  | "UNSUPPORTED_CONTENT"
  | "VERIFICATION_UNAVAILABLE"
  | "INVALID_URL";

export interface EvidenceValidationResult {
  url: string;
  finalUrl: string;
  status: EvidenceVerificationStatus;
  httpStatusCode?: number;
  claimsSupported: boolean | null; // true = supported, false = unsupported/404, null = unavailable
  reason: string;
  checkedAt: string;
  soft404Detected?: boolean;
  pageTitle?: string;
  isPaywalledOrBlocked?: boolean;
}

/**
 * Validates whether an article source URL genuinely exists and corroborates
 * the displayed safety incident claims.
 *
 * Implements:
 * 1. SSRF prevention for initial URL and all redirect hops.
 * 2. Bounded redirects (max 3) and timeouts (default 6s).
 * 3. HTTP 404/410 detection.
 * 4. Soft-404 detection (page title / content indicating deleted or missing articles).
 * 5. Honest handling of 403, rate limits (429), paywalls, and timeouts as VERIFICATION_UNAVAILABLE.
 * 6. Claim support checking to verify that returned text actually mentions the incident.
 */
export async function validateArticleEvidenceUrl(
  url: string,
  context?: {
    title?: string;
    summary?: string;
    locality?: string | null;
    city?: string | null;
    category?: string | null;
  },
  options?: {
    maxRedirects?: number;
    timeoutMs?: number;
    skipNetworkInTest?: boolean;
  },
): Promise<EvidenceValidationResult> {
  const checkedAt = new Date().toISOString();
  const maxRedirects = options?.maxRedirects ?? 3;
  const timeoutMs = options?.timeoutMs ?? 6000;

  // 1. Initial format and SSRF validation
  const safeCheck = await validateSafeUrl(url);
  if (!safeCheck.valid || !safeCheck.url) {
    return {
      url,
      finalUrl: url,
      status: "INVALID_URL",
      claimsSupported: false,
      reason: safeCheck.error || "URL violates security policy or is malformed.",
      checkedAt,
    };
  }

  // 2. Known synthetic or test URL pattern check
  if (isKnownSyntheticOrTestUrl(url)) {
    return {
      url,
      finalUrl: url,
      status: "BROKEN_LINK_404",
      claimsSupported: false,
      reason: "Confirmed synthetic/test fixture URL pattern. Not genuine publisher news.",
      checkedAt,
    };
  }

  // 3. Network fetch with manual redirect following and SSRF validation at every hop
  let currentUrl = safeCheck.url.toString();
  let redirectsFollowed = 0;
  let finalStatus = 200;
  let bodyText = "";

  while (redirectsFollowed <= maxRedirects) {
    try {
      const res = await fetch(currentUrl, {
        method: "GET",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; SHEield-AI-EvidenceValidator/1.0; +https://sheield.ai/verification)",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        redirect: "manual",
        signal: AbortSignal.timeout(timeoutMs),
      });

      finalStatus = res.status;

      // Handle Redirects manually to validate destination against SSRF
      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const location = res.headers.get("location");
        if (!location) {
          return {
            url,
            finalUrl: currentUrl,
            status: "BROKEN_LINK_404",
            httpStatusCode: res.status,
            claimsSupported: false,
            reason: `Publisher returned redirect status ${res.status} without a Location header.`,
            checkedAt,
          };
        }

        redirectsFollowed++;
        if (redirectsFollowed > maxRedirects) {
          return {
            url,
            finalUrl: currentUrl,
            status: "VERIFICATION_UNAVAILABLE",
            httpStatusCode: res.status,
            claimsSupported: null,
            reason: `Exceeded maximum redirect limit (${maxRedirects}).`,
            checkedAt,
          };
        }

        const resolvedRedirectUrl = new URL(location, currentUrl).toString();
        const redirectSafeCheck = await validateSafeUrl(resolvedRedirectUrl);
        if (!redirectSafeCheck.valid || !redirectSafeCheck.url) {
          return {
            url,
            finalUrl: resolvedRedirectUrl,
            status: "INVALID_URL",
            claimsSupported: false,
            reason: `Redirect target violates SSRF policy: ${redirectSafeCheck.error}`,
            checkedAt,
          };
        }

        currentUrl = redirectSafeCheck.url.toString();
        continue;
      }

      // Check HTTP 404 / 410
      if (res.status === 404 || res.status === 410) {
        return {
          url,
          finalUrl: currentUrl,
          status: "BROKEN_LINK_404",
          httpStatusCode: res.status,
          claimsSupported: false,
          reason: `Publisher returned HTTP ${res.status} (${res.status === 404 ? "Not Found" : "Gone"}).`,
          checkedAt,
        };
      }

      // Check 403, 429, 503, Cloudflare paywalls / anti-bot
      if ([401, 403, 429, 500, 502, 503, 504].includes(res.status)) {
        return {
          url,
          finalUrl: currentUrl,
          status: "VERIFICATION_UNAVAILABLE",
          httpStatusCode: res.status,
          claimsSupported: null,
          isPaywalledOrBlocked: true,
          reason: `Publisher response HTTP ${res.status} (paywall, rate-limit, or anti-bot challenge). Evidence verification unavailable.`,
          checkedAt,
        };
      }

      if (!res.ok) {
        return {
          url,
          finalUrl: currentUrl,
          status: "VERIFICATION_UNAVAILABLE",
          httpStatusCode: res.status,
          claimsSupported: null,
          reason: `Publisher returned unexpected HTTP status ${res.status}.`,
          checkedAt,
        };
      }

      // Read response body (limited to 256KB to avoid memory bloat)
      const reader = res.body?.getReader();
      if (reader) {
        let bytesRead = 0;
        const maxBytes = 256 * 1024;
        const chunks: Uint8Array[] = [];
        while (bytesRead < maxBytes) {
          const { done, value } = await reader.read();
          if (done || !value) break;
          chunks.push(value);
          bytesRead += value.length;
        }
        const decoder = new TextDecoder("utf-8", { fatal: false });
        bodyText = decoder.decode(Buffer.concat(chunks));
      } else {
        bodyText = await res.text();
      }

      break;
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      return {
        url,
        finalUrl: currentUrl,
        status: "VERIFICATION_UNAVAILABLE",
        claimsSupported: null,
        reason: `Network verification unavailable (${errMsg}).`,
        checkedAt,
      };
    }
  }

  // 4. Extract HTML metadata: title and headings
  const pageTitleMatch = bodyText.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = pageTitleMatch ? stripHtmlTags(pageTitleMatch[1]).trim() : undefined;

  // 5. Detect Soft-404 Pages
  const soft404Regex =
    /\b(404\s*-\s*page not found|page not found|page doesn'?t exist|article not found|story not found|content unavailable|we couldn'?t find the page|error 404|page expired|oops! that page can'?t be found|the page you are looking for does not exist)\b/i;

  const titleHasSoft404 = pageTitle ? soft404Regex.test(pageTitle) : false;
  const h1Match = bodyText.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? stripHtmlTags(h1Match[1]).trim() : "";
  const h1HasSoft404 = soft404Regex.test(h1Text);

  if (titleHasSoft404 || h1HasSoft404) {
    return {
      url,
      finalUrl: currentUrl,
      status: "SOFT_404",
      httpStatusCode: finalStatus,
      claimsSupported: false,
      soft404Detected: true,
      pageTitle,
      reason: `Publisher page is a soft-404: Title or heading indicates article does not exist ("${pageTitle || h1Text}").`,
      checkedAt,
    };
  }

  // 6. Check Claim Support
  // Verify that the retrieved article actually supports the claims made in SHEield AI
  if (context) {
    const cleanBody = stripHtmlTags(bodyText).toLowerCase();
    const cleanTitle = pageTitle ? pageTitle.toLowerCase() : "";

    const keywords: string[] = [];

    // Extract content keywords from title
    if (context.title) {
      const words = context.title
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !isStopword(w));
      keywords.push(...words);
    }

    // Extract locality/city
    const localityTerm = context.locality?.toLowerCase().trim();
    const cityTerm = context.city?.toLowerCase().trim();

    // Count matches
    const matchedKeywords = keywords.filter((k) => cleanBody.includes(k) || cleanTitle.includes(k));

    const localityMatched = Boolean(
      (localityTerm && (cleanBody.includes(localityTerm) || cleanTitle.includes(localityTerm))) ||
      (cityTerm && (cleanBody.includes(cityTerm) || cleanTitle.includes(cityTerm))),
    );

    const matchRatio = keywords.length > 0 ? matchedKeywords.length / keywords.length : 1;

    // Must have at least 25% title keyword overlap or locality corroboration
    if (matchRatio >= 0.25 || (localityMatched && matchedKeywords.length >= 1)) {
      return {
        url,
        finalUrl: currentUrl,
        status: "VERIFIED",
        httpStatusCode: finalStatus,
        claimsSupported: true,
        pageTitle,
        reason: `Article verified and active. Content corroborates reported incident (${matchedKeywords.length} matching keywords${localityMatched ? ", locality confirmed" : ""}).`,
        checkedAt,
      };
    }

    return {
      url,
      finalUrl: currentUrl,
      status: "UNSUPPORTED_CONTENT",
      httpStatusCode: finalStatus,
      claimsSupported: false,
      pageTitle,
      reason: `Page is accessible but returned text does not corroborate the reported safety incident (0 matching narrative keywords).`,
      checkedAt,
    };
  }

  return {
    url,
    finalUrl: currentUrl,
    status: "VERIFIED",
    httpStatusCode: finalStatus,
    claimsSupported: true,
    pageTitle,
    reason: "Publisher article is active and accessible.",
    checkedAt,
  };
}

function isStopword(w: string): boolean {
  const stopwords = new Set([
    "with",
    "from",
    "that",
    "this",
    "were",
    "been",
    "have",
    "after",
    "into",
    "near",
    "about",
    "along",
    "over",
    "under",
    "also",
    "some",
    "more",
    "then",
    "will",
    "when",
    "what",
    "where",
    "which",
    "there",
    "their",
    "they",
    "woman",
    "police",
    "case",
    "incident",
    "report",
    "news",
  ]);
  return stopwords.has(w);
}
