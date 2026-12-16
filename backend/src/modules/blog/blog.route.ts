import { Router } from "express";
import {
  createBlog,
  getBlogs,
  deleteBlog,
  getBlog,
  updateBlog,
  toggleLike,
} from "./blog.controller";
import { requireAuth, optionalAuth } from "../../middleware/auth.middleware";

const router = Router();

router.get("/", optionalAuth, getBlogs);
router.get("/:id", optionalAuth, getBlog);

router.post("/", requireAuth, createBlog);
router.patch("/:id", requireAuth, updateBlog);
router.delete("/:id", requireAuth, deleteBlog);
router.post("/:id/like", requireAuth, toggleLike);

export default router;