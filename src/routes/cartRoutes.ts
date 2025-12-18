import { Router, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth";
import Cart from "../models/Cart";
import Product from "../models/Product";
import mongoose from "mongoose";

const router = Router();

// GET /api/cart (autenticado)
router.get("/", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const cart = await Cart.findOne({ userId }).populate("items.productId");
    return res.status(200).json(cart || { items: [] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/cart/add (autenticado)
router.put("/add", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { productId, quantity } = req.body || {};

    if (
      !productId ||
      typeof productId !== "string" ||
      typeof quantity !== "number" ||
      quantity <= 0
    ) {
      return res.status(400).json({ message: "Invalid fields" });
    }

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    const existing = cart.items.find(
      (item) => item.productId.toString() === productId
    );

    const currentQty = existing ? existing.quantity : 0;
    const newQty = currentQty + quantity;

    if (newQty > product.stock) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    if (existing) {
      existing.quantity = newQty;
    } else {
      cart.items.push({ productId: product._id, quantity });
    }

    await cart.save();
    await cart.populate("items.productId");

    return res.status(200).json(cart);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
