import express, { Request, Response } from "express";
import env from "dotenv";
env.config();
import cors from "cors";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";
import { auth } from "./lib/auth";

const app = express();
const port = process.env.PORT || 3005;

// Apply middleware first
app.use(express.json());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));

app.use("/api/auth", (req, res, next) => {
  console.log("📩 Incoming auth request:", req.method, req.path);
  console.log("Body:", req.body);
  next();
});

// Register auth routes using use() instead of all()
app.use("/api/auth", toNodeHandler(auth));

app.get("/", (req: Request, res: Response): void => {
  res.status(200).json({
    msg: `Server is running UP`,
  });
  return;
});

app.get("/api/me", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  res.json(session);
  return;
});

app.listen(port, () => {
  console.log(`Server is running on https://localhost:${port}`);
});
