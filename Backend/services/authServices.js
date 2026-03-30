import { User } from "../models/authModel.js";

export const registerUserService = async ({ name, email, password }) => {
  const userExists = await User.findOne({ email });

  if (userExists) {
    throw new Error("User already exists");
  }

  const user = await User.create({ name, email, password });

  return user;
};

export const loginUserService = async ({ email, password }) => {
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    throw new Error("Invalid email or password");
  }

  return user;
};

export const getUserDetailsService = async (id) => {
  const user = await User.findById(id).select("-password");

  if (!user) {
    throw new Error("User not found");
  }
  return user;
};
