const validator = require("validator");

exports.validateRegister = (req, res, next) => {
    const { name, email, password } = req.body;

    // Check for missing or empty fields
    if (!name || !email || !password || (typeof name === "string" && !name.trim())) {
        return res.status(400).json({
            success: false,
            message: "All fields (name, email, password) are required."
        });
    }

    // Email format validation
    if (!validator.isEmail(email)) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format."
        });
    }

    // Password length validation
    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 6 characters long."
        });
    }

    next(); // Pass control to the controller if validation passes
};

exports.validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    // Check for missing fields
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields (email, password) are required."
        });
    }

    // Email format validation
    if (!validator.isEmail(email)) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format."
        });
    }

    next(); // Pass control to the controller if validation passes
};
