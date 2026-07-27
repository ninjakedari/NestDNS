import jwt from "jsonwebtoken";

export function verifyJwt(req, res, next) {
  const token = req.cookies.accessToken;
  if (!token) {
    return res.status(401).json({ error: "Access token missing" });
  }

  try {
    const decided = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decided.userId;
    next();
  } catch (error) {
    return res.status(403).json({ error: "Invalid or expired token" });
  }
}
