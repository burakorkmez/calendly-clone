// Usernames become public URLs (slotify.fun/<username>), so they can't collide with app routes.
const RESERVED = new Set([
  "about", "admin", "api", "app", "apple-icon", "b", "blog", "dashboard", "docs", "help", "icon",
  "images", "login", "logout", "onboarding", "pricing", "privacy", "settings", "sign-in", "sign-up",
  "signin", "signup", "slotify", "support", "terms", "www",
]);

/** Lowercases and trims what the user typed. */
export function normalizeUsername(input: string) {
  return input.trim().toLowerCase();
}

/** Returns an error message, or null when the (normalized) username is valid. */
export function usernameError(username: string): string | null {
  if (username.length < 3) return "Use at least 3 characters.";
  if (username.length > 30) return "Use at most 30 characters.";
  if (!/^[a-z0-9-]+$/.test(username)) return "Use only lowercase letters, numbers and hyphens.";
  if (username.startsWith("-") || username.endsWith("-")) return "Can't start or end with a hyphen.";
  if (RESERVED.has(username)) return "That name is reserved. Try another.";
  return null;
}
