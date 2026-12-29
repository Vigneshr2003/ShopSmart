import type { Request, Response } from "express";
import { listUsers } from "../modules/auth/authStore.js";
import { toPublicUser } from "../types/auth.types.js";

/** Admin-only user directory endpoint demonstrating RBAC protection. */
export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  const users = await listUsers();
  res.status(200).json({ users: users.map(toPublicUser) });
};

/** Accessible to both authenticated clients and admins. */
export const getMyProfile = (req: Request, res: Response): void => {
  res.status(200).json({ user: req.user });
};
