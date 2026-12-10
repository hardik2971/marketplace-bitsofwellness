import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { admin } from "./admin-api";

/** Holds the login token the admin issued. Only the admin can make or check one. */
export const SESSION_COOKIE = "bow_session";
/** Non-sensitive, JS-readable cookie used only to show the user's first name in the header. */
export const NAME_COOKIE = "bow_uname";

export type PublicUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phone: string;
  company: string;
  country: string;
  createdAt: string;
};

export type Session = { user: PublicUser; token: string; maxAge: number };

export const sessionToken = async () => (await cookies()).get(SESSION_COOKIE)?.value;

/** The signed-in customer; null when not logged in. Throws if the admin can't be reached. */
export const currentUser = cache(async (): Promise<PublicUser | null> => {
  const token = await sessionToken();
  if (!token) return null;
  const r = await admin<{ user: PublicUser }>("/market/me", { token });
  if (r.ok) return r.data.user;
  if (r.status === 401) return null;
  throw new Error(r.error);
});

export async function startSession({ token, user, maxAge }: Session) {
  const store = await cookies();
  const secure = process.env.NODE_ENV === "production";
  store.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge });
  store.set(NAME_COOKIE, encodeURIComponent(user.firstName), { httpOnly: false, sameSite: "lax", secure, path: "/", maxAge });
}

export async function endSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(NAME_COOKIE);
}
