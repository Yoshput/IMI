import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
// Authentication & Gatekeeper utilities for Sensitive Sections (Finance, Bonus, Reports)
import { cookies } from "next/headers";

export type SensitiveSection = "finance" | "reports" | "workspace";

export const SESSION_COOKIE_NAMES: Record<SensitiveSection, string> = {
  finance: "isy_finance_session",
  reports: "isy_reports_session",
  workspace: "isy_workspace_session",
};

function password(section: SensitiveSection) {
  const values = {
    workspace: process.env.WORKSPACE_ACCESS_PASSWORD,
    finance: process.env.FINANCE_ACCESS_PASSWORD,
    reports: process.env.REPORTS_ACCESS_PASSWORD,
  };
  return values[section]?.trim();
}
const signingKey = () => process.env.AUTH_SECRET || process.env.SESSION_SECRET;
export function configured(section: SensitiveSection) {
  return Boolean(password(section) && signingKey());
}
function equal(left: string, right: string) {
  const a = Buffer.from(left),
    b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function verifyPassword(section: SensitiveSection, input: string) {
  const expected = password(section);
  if (
    !expected ||
    !configured(section) ||
    typeof input !== "string" ||
    !input.trim() ||
    input.length > 512
  )
    return false;
  const extras =
    section === "workspace"
      ? process.env.WORKSPACE_PASSWORD_ALIASES
      : process.env.MANAGEMENT_ACCESS_PASSWORDS;
  const candidates = [
    expected,
    ...(extras || "")
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean),
  ];
  return candidates.some((candidate) => equal(input.trim(), candidate));
}
function sign(section: SensitiveSection, payload: string) {
  return createHmac("sha256", signingKey()!)
    .update(JSON.stringify([section, password(section), payload]))
    .digest("base64url");
}
export async function generateSessionToken(section: SensitiveSection) {
  if (!configured(section)) throw new Error("Auth configuration missing");
  const payload = `${Date.now() + 8 * 3600000}.${randomBytes(16).toString("hex")}`;
  return payload + "." + sign(section, payload);
}
export async function isSectionUnlocked(section: SensitiveSection) {
  if (!configured(section)) return false;
  const token = (await cookies()).get(SESSION_COOKIE_NAMES[section])?.value;
  if (!token) return false;
  const [expires, nonce, signature, extra] = token.split(".");
  return (
    extra === undefined &&
    Number(expires) > Date.now() &&
    !!nonce &&
    !!signature &&
    equal(signature, sign(section, expires + "." + nonce))
  );
}
