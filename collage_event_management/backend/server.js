require("dotenv").config();
const express = require("express");
const studentRoutes = require("./routes/student.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(express.json());

// API Route Registration
app.use("/api/students", studentRoutes);
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
