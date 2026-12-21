const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/mydatabase")
.then(() => {
    console.log("MongoDB Connected Successfully");
})
.catch((err) => {
    console.log("MongoDB Connection Failed:", err);
});

// API Route
app.get("/", (req, res) => {
    res.send("Backend Connected Successfully");
});

// Start Server
app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});