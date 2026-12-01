const jwt=require("jsonwebtoken");
const User = require("../models/user");

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(" ")[1]; 

    if(token == null) {
        return res.status(401).json({message:"Authorization token required"});
    }
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        return res.status(500).json({message:"Authentication is not configured"});
    }

    jwt.verify(token, jwtSecret, (err, user) => {
        if(err) {
            return res.status(403).json({message: "Token Expired. Please Sign-In again."});
        }
        if (!user.id || req.headers.id !== user.id) {
            return res.status(403).json({message:"Token does not match the requested account"});
        }
        req.user = user;
        next();
    }
    );
};

const requireAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select("role");
        if (!user || user.role !== "admin") {
            return res.status(403).json({ message: "Admin access required" });
        }
        next();
    } catch (error) {
        console.error("Admin authorization failed:", error.message);
        return res.status(500).json({ message: "Unable to verify admin access" });
    }
};

module.exports = {authenticateToken, requireAdmin};
