import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../lib/auth";
import blogRoutes from "./modules/blog/blog.route";
import commentRoutes from "./modules/comment/comment.route";
import tagRoutes from "./modules/tag/tag.route";
import userRoutes from "./modules/user/user.route";
import uploadRoutes from "./modules/upload/upload.route";
import { errorHandler } from "./middleware/error.middleware";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3001";

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  })
);

// Better Auth handles its own body parsing — must be mounted before express.json()
app.all("/api/auth/{*any}", toNodeHandler(auth));

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "Blog API is running",
  });
});

app.use("/api/blogs", blogRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/tags", tagRoutes);
app.use("/api/users", userRoutes);
app.use("/api/uploads", uploadRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// IMPORTANT: Error handler must come last
app.use(errorHandler);

// Local development: bind a port. On Vercel the app is exported as a
// serverless function handler instead (process.env.VERCEL is set there).
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running at 🚀 http://localhost:${PORT}`);
  });
}

export default app;