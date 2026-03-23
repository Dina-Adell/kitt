import jwt from "jsonwebtoken";

export const auth = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return next(new Error("No token provided", { cause: 401 }));

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // userId, name, etc.
        next();
    } catch (err) {
        next(new Error("Invalid token", { cause: 401 }));
    }
};