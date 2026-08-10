exports.register = (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "All Fields are Required"
        });
    }

    res.status(201).json({
        success: true,
        message: "Student Registered Successfully",
        student: {
            name,
            email
        }
    });
};

exports.login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "All Fields are Required"
        });
    }

    res.status(200).json({
        success: true,
        message: "Student Logged In Successfully",
        user: {
            email
        }
    });
};
