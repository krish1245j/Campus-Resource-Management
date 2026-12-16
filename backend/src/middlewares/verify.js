import jwt from "jsonwebtoken";
import config from "../utils/config.js";
export const verifyAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Access denied",
    });
  }

  next();
};

export const verifyJWT = (req, res, next) => {
  const token = /^Bearer (\S+)$/i.exec(req.headers.authorization)?.[1];

  if (!token) {
    return res.status(401).json({
      message: "Token required",
    });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      !["USER", "ADMIN"].includes(decoded.role) ||
      !/^[a-f0-9]{24}$/i.test(decoded.id)
    )
      throw Error();
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

export function verifyUser(req, res, next) {
  if (req.user?.role !== "USER") {
    return res.status(403).json({
      message: "Only students can perform this action",
    });
  }

  next();
}
