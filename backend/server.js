require("dotenv").config();
const express = require("express");
const cors = require("cors");
const supabase = require("./config/supabase");
const authRoutes = require("./routes/authRoutes");
require("dotenv").config();

const app = express();


app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.send("Task Management API is running!");
});


//DB connection test
app.get("/api/test-db", async (req, res) => {
    const { data, error } = await supabase
        .from("users")
        .select("id")
        .limit(1);

    if (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }

    res.json({
        success: true,
        message: "Supabase connection successful!"
    });
});

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
