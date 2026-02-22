const express = require("express");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(express.json());

// Fake user (database ki jagah)
const user = {
  username: "admin",
  password: "12345"
};

// LOGIN ROUTE
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === user.username && password === user.password) {
    const token = jwt.sign(
      { username: user.username },
      process.env.SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful", token });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// PROTECTED ROUTE
app.get("/profile", verifyToken, (req, res) => {
  res.json({ message: "Welcome to profile", user: req.user });
});

// TOKEN VERIFY FUNCTION
function verifyToken(req, res, next) {
  const bearerHeader = req.headers["authorization"];

  if (!bearerHeader) {
    return res.status(403).json({ message: "Token required" });
  }

  const token = bearerHeader.split(" ")[1];

  jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ message: "Invalid token" });

    req.user = decoded;
    next();
  });
}

// SERVER
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
