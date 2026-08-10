require("dotenv").config();
const express = require("express");
const studentRoutes = require("./routes/student.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(express.json());

// API Routes
app.use("/students", studentRoutes);
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`${process.env.APP_NAME || "Server"} Running on Port ${PORT}`);
});
