import express from "express";
import cors from "cors";
import router from "./routes/authRoute.js";
import messageRouter from "./routes/chatRoute.js";
import groupRouter from "./routes/groupRoute.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import cookieParser from "cookie-parser";

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

// Health check
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Routes
app.use("/api/users", router);
app.use("/api/chat", messageRouter);
app.use("/api/groups", groupRouter);

// 404 handler
app.use((req, res, next) => {
  res.status(404);
  next(new Error("Route not found"));
});

// Error handler
app.use(errorHandler);

export default app;
