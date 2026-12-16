import { Router } from "express";
import multer from "multer";
import { uploadImage } from "./upload.controller";
import { requireAuth } from "../../middleware/auth.middleware";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1,
  },
});

const router = Router();

router.post("/", requireAuth, upload.single("file"), uploadImage);

export default router;