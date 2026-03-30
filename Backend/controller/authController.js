import {
  registerUserService,
  loginUserService,
  getUserDetailsService,
} from "../services/authServices.js";
import { generateToken } from "../utils/generateToken.js";

export const registerUser = async (req, res) => {
  try {
    const user = await registerUserService(req.body);

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    return res.status(400).json({
      message: error?.message || "Registration failed",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const user = await loginUserService(req.body);

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    return res.status(401).json({
      message: error?.message || "Login failed",
    });
  }
};

export const getUserDetails = async (req, res) => {
  try {
    const user = await getUserDetailsService(req.user.id);
    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    return res.status(401).json({
      message: error?.message || "Failed to fetch user details",
    });
  }
};
