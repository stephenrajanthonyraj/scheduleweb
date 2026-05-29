// utils/auth.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const hashPassword = (p) => bcrypt.hashSync(p, 10);
const verifyPassword = (p, h) => bcrypt.compareSync(p, h);
const createToken = (uid, email, type) =>
  jwt.sign(
    { sub: uid, email, type },
    process.env.JWT_SECRET,
    { expiresIn: type === "access" ? "1d" : "7d" }
  );

export { hashPassword, verifyPassword, createToken };