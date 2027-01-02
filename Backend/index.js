import "dotenv/config";
import express from "express";
import cors from "cors";
import db from "./db/db.config.js";
import mainRouter from "./src/api/main.routes.js";
import { errorHandler } from "./src/middleWare/errorHandler.js";

const app = express();

const allowedOrigins = [
  "https://chatgptclone.habibaweb.com",
  ...(process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",")
        .map((o) => o.trim())
        .filter(Boolean)
    : []),
];

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "x-user-id",
    "x-session-id",
    "Cache-Control",
    "Pragma",
  ],
  credentials: true,
};

app.use(cors(corsOptions));
app.options("/{*splat}", cors(corsOptions));

app.use(express.json());
app.use("/api", mainRouter);

app.get("/test", (req, res) => {
  res.send("hello from backend");
});

app.use(errorHandler);

const PORT = process.env.PORT || 3006;

async function startserver() {
  try {
    const connection = await db.getConnection();
    connection.release();
    console.log("db connected");
  } catch (error) {
    console.error("db connection warning:", error);
  }

  app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
  });
}

startserver();
