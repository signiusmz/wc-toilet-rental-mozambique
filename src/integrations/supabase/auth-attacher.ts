import { createMiddleware } from "@tanstack/react-start";
import { supabase } from "./client";

export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    if (typeof window === "undefined") {
      return next();
    }
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (token) {
        return next({
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch {
      // Proceed unauthenticated; protected server functions will enforce auth.
    }
    return next();
  },
);