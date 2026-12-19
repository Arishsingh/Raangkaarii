import "server-only";

import { auth } from "@/auth";
import type { Session } from "next-auth";

import { emailIsAdmin } from "@/lib/admin-emails";
import { emailIsVerified } from "@/lib/users-store";

export { ADMIN_EMAILS, emailIsAdmin } from "@/lib/admin-emails";

/**
 * Every admin surface and server action calls this — never trust the UI.
 *
 * The address comes from the session Auth.js signed, not from anything the
 * request carried, and a session only ever holds an address that was either
 * registered here or asserted by Google.
 */
export async function getAdminUser(): Promise<Session["user"] | null> {
  const session = await auth();
  const user = session?.user;
  if (!user) return null;

  if (!emailIsAdmin(user.email)) return null;
  /**
   * Registration does not verify ownership of an address, so being on the
   * list is not enough: someone could sign up with an admin's address. The
   * address must also have been proven (Google, or a password-reset link).
   */
  if (!(await addressIsVerified(user.email!))) return null;
  return user;
}

/**
 * The accounts database is a separate service. One dropped connection used to
 * switch every admin control off (the pencil, the prices) until the next page
 * load, so a proven address is remembered briefly and a failed lookup is tried
 * once more. A lookup that still fails counts as "not verified" — it never
 * grants access.
 */
const VERIFIED_FOR_MS = 10 * 60_000;
const verifiedUntil = new Map<string, number>();

async function addressIsVerified(email: string): Promise<boolean> {
  const key = email.trim().toLowerCase();
  const until = verifiedUntil.get(key);
  if (until && until > Date.now()) return true;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const verified = await emailIsVerified(email);
      if (verified) verifiedUntil.set(key, Date.now() + VERIFIED_FOR_MS);
      else verifiedUntil.delete(key);
      return verified;
    } catch (caught) {
      if (attempt === 2) console.error("Could not verify admin email", caught);
    }
  }
  return false;
}

export async function isAdmin() {
  return (await getAdminUser()) !== null;
}
