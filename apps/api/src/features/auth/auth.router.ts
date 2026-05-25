import { Router, type Request, type Response, type NextFunction } from "express";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { z } from "zod";
import { signToken } from "../../lib/auth";
import { requireAuth } from "./auth.middleware";
import * as authService from "./auth.service";
import { AppError } from "../../lib/errors";

export const authRouter = Router();

// Setup passport with GoogleStrategy if credentials are provided
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL ?? "/auth/google/callback",
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email =
            profile.emails?.[0]?.value ?? "";
          const avatarUrl = profile.photos?.[0]?.value;
          const user = await authService.findOrCreateUserByGoogle({
            googleId: profile.id,
            email,
            name: profile.displayName,
            avatarUrl,
          });
          done(null, user);
        } catch (err) {
          done(err as Error);
        }
      },
    ),
  );
}

// GET /auth/google
authRouter.get(
  "/google",
  (req: Request, res: Response, next: NextFunction) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
      res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Google OAuth not configured" });
      return;
    }
    passport.authenticate("google", { scope: ["profile", "email"], session: false })(req, res, next);
  },
);

// GET /auth/google/callback
authRouter.get(
  "/google/callback",
  (req: Request, res: Response, next: NextFunction) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
      res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Google OAuth not configured" });
      return;
    }
    passport.authenticate("google", { session: false }, (err: Error | null, user: Express.User | false) => {
      if (err) return next(err);
      if (!user) {
        return res.redirect(`${process.env.FRONTEND_URL ?? "http://localhost:3000"}/?error=auth_failed`);
      }
      const typedUser = user as { id: string; role: string };
      const token = signToken({ userId: typedUser.id, role: typedUser.role });
      const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3000";
      res.redirect(`${frontendUrl}/?token=${token}`);
    })(req, res, next);
  },
);

// POST /auth/dev-login
authRouter.post(
  "/dev-login",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (process.env.NODE_ENV !== "development") {
        throw new AppError(403, "FORBIDDEN", "Dev login only available in development");
      }
      const schema = z.object({ email: z.string().email() });
      const { email } = schema.parse(req.body);
      const user = await authService.devLogin(email);
      const token = signToken({ userId: user.id, role: user.role });
      res.json({ token, user });
    } catch (err) {
      next(err);
    }
  },
);

// GET /auth/me
authRouter.get(
  "/me",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await authService.findUserById(req.user!.id);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },
);
