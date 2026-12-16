import { Router } from "express";
import { getMe, getUser, updateMe } from "./user.controller";
import { requireAuth } from "../../middleware/auth.middleware";

const router = Router();

router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, updateMe);
router.get("/:id", getUser);

export default router;