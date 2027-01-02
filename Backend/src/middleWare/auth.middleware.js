import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const guestId = req.headers["x-user-id"]?.toString().trim();
    const isValidGuestId =
      guestId && guestId.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(guestId);

    if (isValidGuestId) {
      req.user = { id: guestId, isGuest: true };
      return next();
    }

    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const token = authHeader.slice(7).trim();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id ?? decoded.userId ?? decoded.sub;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Token missing user identity.",
      });
    }

    req.user = { id: userId };
    next();
  } catch (error) {
    console.error("JWT VERIFY ERROR:", error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
}
