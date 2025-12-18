import express from "express";
import authRoutes from "./routes/authRoutes";
import productRoutes from "./routes/productRoutes";
import cartRoutes from "./routes/cartRoutes";
import {
  jsonErrorHandler,
  notFoundHandler,
  genericErrorHandler,
} from "./middleware/errorHandler";

const app = express();

app.use(express.json());
app.use(jsonErrorHandler);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

app.use(notFoundHandler);
app.use(genericErrorHandler);

export default app;
