import User from "../models/user.model.js";
import jwt from "jsonwebtoken";


// 🔐 Generate Access + Refresh Tokens
const generateTokens = (userId) => {
	const accessToken = jwt.sign(
		{ userId },
		process.env.ACCESS_TOKEN_SECRET,
		{ expiresIn: "15m" }
	);

	const refreshToken = jwt.sign(
		{ userId },
		process.env.REFRESH_TOKEN_SECRET,
		{ expiresIn: "7d" }
	);

	return { accessToken, refreshToken };
};


// 🍪 Set HTTP Only Cookies
const setCookies = (res, accessToken, refreshToken) => {
	res.cookie("accessToken", accessToken, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "strict",
		maxAge: 15 * 60 * 1000, // 15 min
	});

	res.cookie("refreshToken", refreshToken, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "strict",
		maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
	});
};


// ==========================
// 🟢 SIGNUP CONTROLLER
// ==========================
export const signup = async (req, res) => {
	try {
		const { name, email, password } = req.body;

		const existingUser = await User.findOne({ email });

		if (existingUser) {
			return res.status(400).json({
				message: "User already exists",
			});
		}

		const user = await User.create({
			name,
			email,
			password,
		});

		const { accessToken, refreshToken } = generateTokens(user._id);

		setCookies(res, accessToken, refreshToken);

		res.status(201).json({
			_id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		});
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};


// ==========================
// 🔵 LOGIN CONTROLLER
// ==========================
export const login = async (req, res) => {
	try {
		const { email, password } = req.body;

		const user = await User.findOne({ email });

		if (!user) {
			return res.status(400).json({
				message: "Invalid email or password",
			});
		}

		const isMatch = await user.comparePassword(password);

		if (!isMatch) {
			return res.status(400).json({
				message: "Invalid email or password",
			});
		}

		const { accessToken, refreshToken } = generateTokens(user._id);

		setCookies(res, accessToken, refreshToken);

		res.json({
			_id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		});
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};


// ==========================
// 🔴 LOGOUT CONTROLLER
// ==========================
export const logout = async (req, res) => {
	try {
		res.clearCookie("accessToken");
		res.clearCookie("refreshToken");

		res.json({
			message: "Logged out successfully",
		});
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};


// ==========================
// 🟡 REFRESH TOKEN
// ==========================
export const refreshToken = async (req, res) => {
	try {
		const token = req.cookies.refreshToken;

		if (!token) {
			return res.status(401).json({
				message: "No refresh token provided",
			});
		}

		const decoded = jwt.verify(
			token,
			process.env.REFRESH_TOKEN_SECRET
		);

		const accessToken = jwt.sign(
			{ userId: decoded.userId },
			process.env.ACCESS_TOKEN_SECRET,
			{ expiresIn: "15m" }
		);

		res.cookie("accessToken", accessToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "strict",
			maxAge: 15 * 60 * 1000,
		});

		res.json({
			message: "Token refreshed successfully",
		});
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};


// ==========================
// 🟣 GET PROFILE
// ==========================
export const getProfile = async (req, res) => {
	try {
		res.json(req.user);
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};