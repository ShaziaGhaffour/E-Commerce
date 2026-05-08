import express from "express";
import {
	createProduct,
	deleteProduct,
	getAllProducts,
	getFeaturedProducts,
	getProductsByCategory,
	getRecommendedProducts,
	toggleFeaturedProduct,
} from "../controllers/product.controller.js";

import { adminRoute, protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

/* =========================
   PUBLIC ROUTES (NO ADMIN)
========================= */

// Get all products (PUBLIC)
router.get("/", getAllProducts);

// Featured products (PUBLIC)
router.get("/featured", getFeaturedProducts);

// Products by category (PUBLIC)
router.get("/category/:category", getProductsByCategory);

// Recommended products (PUBLIC)
router.get("/recommendations", getRecommendedProducts);


/* =========================
   ADMIN ONLY ROUTES
========================= */

// Create product (ADMIN)
router.post("/", protectRoute, adminRoute, createProduct);

// Update featured status (ADMIN)
router.patch("/:id", protectRoute, adminRoute, toggleFeaturedProduct);

// Delete product (ADMIN)
router.delete("/:id", protectRoute, adminRoute, deleteProduct);

export default router;