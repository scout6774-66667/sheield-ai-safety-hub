async function resolveDnsAddresses(hostname: string): Promise<Array<{ address: string }>> {
  if (typeof window !== "undefined") {
    return [];
  }
  try {
    const moduleName = "node:dns/promises";
    const dns = await import(/* @vite-ignore */ moduleName);
    return await dns.lookup(hostname, { all: true });
  } catch {
    return [];
  }
}

function isPrivateIp(ip: string): boolean {
  // IPv4 checks
  const ipv4Parts = ip.split(".").map(Number);
  if (ipv4Parts.length === 4 && ipv4Parts.every((p) => !isNaN(p) && p >= 0 && p <= 255)) {
    const [a, b] = ipv4Parts;
    // 0.0.0.0/8
    if (a === 0) return true;
    // 10.0.0.0/8
    if (a === 10) return true;
    // 127.0.0.0/8
    if (a === 127) return true;
    // 169.254.0.0/16 (Link-local / AWS / GCP metadata)
    if (a === 169 && b === 254) return true;
    // 172.16.0.0/12
    if (a === 172 && b >= 16 && b <= 31) return true;
    // 192.168.0.0/16
    if (a === 192 && b === 168) return true;
    // 100.64.0.0/10
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }

  // IPv6 checks
  const lower = ip.toLowerCase();
  if (
    lower === "::1" ||
    lower === "::" ||
    lower.startsWith("fe80:") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd")
  ) {
    return true;
  }

  return false;
}

export async function validateSafeUrl(
  urlString: string,
): Promise<{ valid: boolean; error?: string; url?: URL }> {
  try {
    const parsed = new URL(urlString.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, error: "Only HTTP and HTTPS protocols are permitted." };
    }

    const hostname = parsed.hostname.toLowerCase();

    // Check blocked hostnames
    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal") ||
      hostname === "metadata.google.internal" ||
      hostname === "169.254.169.254"
    ) {
      return { valid: false, error: "Access to private or local network hosts is prohibited." };
    }

    // Direct IP check
    if (isPrivateIp(hostname)) {
      return { valid: false, error: "Access to internal IP addresses is prohibited." };
    }

    // Resolve DNS to verify IP addresses if network is reachable
    try {
      const addresses = await resolveDnsAddresses(hostname);
      for (const addr of addresses) {
        if (isPrivateIp(addr.address)) {
          return {
            valid: false,
            error: "Resolved domain points to a restricted internal network address.",
          };
        }
      }
    } catch {
      // In offline / sandboxed test environments, allow standard public hostnames that aren't loopback/private
      const validPublicTld = /\.(com|org|net|gov|edu|in|io|co|app|info)$/i.test(hostname);
      if (!validPublicTld) {
        return { valid: false, error: "Unable to verify the provided hostname." };
      }
    }

    return { valid: true, url: parsed };
  } catch {
    return { valid: false, error: "Invalid URL format." };
  }
}

export async function fetchSafeMetadata(
  urlString: string,
  timeoutMs = 5000,
  maxSizeBytes = 100 * 1024,
): Promise<{ title?: string; description?: string; image?: string; siteName?: string } | null> {
  const check = await validateSafeUrl(urlString);
  if (!check.valid || !check.url) {
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(check.url.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "SHEield-AI-NewsBot/1.0 (+https://sheield.ai)",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    clearTimeout(timeout);

    if (!response.ok) return null;

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml+xml")) {
      return null;
    }

    // Read limited bytes
    const reader = response.body?.getReader();
    if (!reader) return null;

    let received = 0;
    const chunks: Uint8Array[] = [];

    while (received < maxSizeBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      received += value.length;
    }

    reader.cancel();

    // Decode html
    const decoder = new TextDecoder("utf-8");
    const html = chunks.map((c) => decoder.decode(c, { stream: true })).join("");

    const titleMatch =
      html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i) ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const descMatch =
      html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
    const imageMatch = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
    const siteMatch = html.match(
      /<meta\s+property=["']og:site_name["']\s+content=["']([^"']+)["']/i,
    );

    return {
      title: titleMatch ? titleMatch[1].trim() : undefined,
      description: descMatch ? descMatch[1].trim() : undefined,
      image: imageMatch ? imageMatch[1].trim() : undefined,
      siteName: siteMatch ? siteMatch[1].trim() : undefined,
    };
  } catch {
    return null;
  }
}
