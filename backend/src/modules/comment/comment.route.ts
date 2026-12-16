import { Router } from "express";
import {
  createComment,
  getComments,
  deleteComment,
} from "./comment.controller";
import { requireAuth } from "../../middleware/auth.middleware";

const router = Router();

router.get("/blog/:blogId", getComments);
router.post("/", requireAuth, createComment);
router.delete("/:id", requireAuth, deleteComment);

export default router;