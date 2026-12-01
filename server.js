require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
require("./models/User");
require("./models/Certificate");
require("./models/VerificationLog");

const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth")); // NEW
app.use("/api/public", require("./routes/public"));
   app.use("/api/admin", require("./routes/admin"));
   app.use("/api/employer", require("./routes/employer"));
   app.use("/api/student", require("./routes/student"));
connectDB()
  .then(() =>
    app.listen(process.env.PORT, () =>
      console.log(`Server running on http://localhost:${process.env.PORT}`)
    )
  )
  .catch((err) => console.error("DB connection failed:", err.message));