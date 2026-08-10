exports.registerStudent = (req, res) => {
    // Controller assumes data is already validated by middleware
    const { name, email } = req.body;

    const newStudent = { id: Date.now(), name, email };

    return res.status(201).json({
        success: true,
        message: "Student successfully registered.",
        data: newStudent
    });
};

exports.loginStudent = (req, res) => {
    // Controller assumes data is already validated by middleware
    const { email } = req.body;

    return res.status(200).json({
        success: true,
        message: "Student logged in successfully.",
        data: {
            email
        }
    });
};
