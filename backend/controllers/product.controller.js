import cloudinary from "../lib/cloudinary.js";
import Product from "../models/product.model.js";

// GET ALL PRODUCTS
export const getAllProducts = async (req, res) => {
	try {
		const products = await Product.find({});
		res.json({ products });
	} catch (error) {
		console.log("Error in getAllProducts controller", error.message);
		res.status(500).json({
			message: "Server error",
			error: error.message,
		});
	}
};

// GET FEATURED PRODUCTS (NO REDIS - DIRECT DB)
export const getFeaturedProducts = async (req, res) => {
	try {
		const featuredProducts = await Product.find({
			isFeatured: true,
		}).lean();

		if (!featuredProducts || featuredProducts.length === 0) {
			return res.status(404).json({
				message: "No featured products found",
			});
		}

		res.json(featuredProducts);
	} catch (error) {
		console.log("Error in getFeaturedProducts controller", error.message);
		res.status(500).json({
			message: "Server error",
			error: error.message,
		});
	}
};

// CREATE PRODUCT
export const createProduct = async (req, res) => {
	try {
		const { name, description, price, image, category } = req.body;

		let cloudinaryResponse = null;

		if (image) {
			cloudinaryResponse = await cloudinary.uploader.upload(image, {
				folder: "products",
			});
		}

		const product = await Product.create({
			name,
			description,
			price,
			image: cloudinaryResponse?.secure_url || "",
			category,
		});

		res.status(201).json(product);
	} catch (error) {
		console.log("Error in createProduct controller", error.message);
		res.status(500).json({
			message: "Server error",
			error: error.message,
		});
	}
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id);

		if (!product) {
			return res.status(404).json({
				message: "Product not found",
			});
		}

		// delete image from cloudinary
		if (product.image) {
			try {
				const publicId = product.image.split("/").pop().split(".")[0];

				await cloudinary.uploader.destroy(`products/${publicId}`);
			} catch (error) {
				console.log("Error deleting image from cloudinary", error);
			}
		}

		await Product.findByIdAndDelete(req.params.id);

		res.json({ message: "Product deleted successfully" });
	} catch (error) {
		console.log("Error in deleteProduct controller", error.message);
		res.status(500).json({
			message: "Server error",
			error: error.message,
		});
	}
};

// RECOMMENDED PRODUCTS
export const getRecommendedProducts = async (req, res) => {
	try {
		const products = await Product.aggregate([
			{ $sample: { size: 4 } },
			{
				$project: {
					_id: 1,
					name: 1,
					description: 1,
					image: 1,
					price: 1,
				},
			},
		]);

		res.json(products);
	} catch (error) {
		console.log(
			"Error in getRecommendedProducts controller",
			error.message
		);

		res.status(500).json({
			message: "Server error",
			error: error.message,
		});
	}
};

// GET PRODUCTS BY CATEGORY
export const getProductsByCategory = async (req, res) => {
	try {
		const { category } = req.params;

		const products = await Product.find({ category });

		res.json({ products });
	} catch (error) {
		console.log(
			"Error in getProductsByCategory controller",
			error.message
		);

		res.status(500).json({
			message: "Server error",
			error: error.message,
		});
	}
};

// TOGGLE FEATURED PRODUCT (NO CACHE)
export const toggleFeaturedProduct = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id);

		if (!product) {
			return res.status(404).json({
				message: "Product not found",
			});
		}

		product.isFeatured = !product.isFeatured;

		const updatedProduct = await product.save();

		res.json(updatedProduct);
	} catch (error) {
		console.log(
			"Error in toggleFeaturedProduct controller",
			error.message
		);

		res.status(500).json({
			message: "Server error",
			error: error.message,
		});
	}
};