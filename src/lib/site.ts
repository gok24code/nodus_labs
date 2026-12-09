export const NODUS_COMPILER_REPO_URL =
  "https://github.com/gok24code/nodus_compiler/";
export const NODUS_COMPILER_REPO_SLUG = "gok24code/nodus_compiler";
export const NODUS_COMPILER_LICENSE = "Apache 2.0";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "https://noduslabs.com";
}
