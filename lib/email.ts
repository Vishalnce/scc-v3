const allowedDomains = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
]);

export function isAllowedEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const [, domain] = normalizedEmail.match(/^[^\s@]+@([^\s@]+\.[^\s@]+)$/) || [];
  return Boolean(domain && allowedDomains.has(domain));
}
