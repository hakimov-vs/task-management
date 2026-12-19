
const supabase = require("../config/supabase");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const { data: existingUser } = await supabase
            .from("users")
            .select("id")
            .eq("email", normalizedEmail)
            .maybeSingle();

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const { data: user, error } = await supabase
            .from("users")
            .insert({
                full_name: full_name.trim(),
                email: normalizedEmail,
                password_hash: passwordHash
            })
            .select("id, full_name, email")
            .single();

        if (error) {
            return res.status(500).json({
                message: "Could not register user."
            });
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(201).json({
            message: "Registration successful.",
            token,
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error during registration."
        });
    }
};

module.exports = { register };
