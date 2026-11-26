const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// Give each CRUD router access to the MySQL connection pool.
app.use((req, res, next) => {
  req.db = db;
  next();
});

app.get("/api/health", async (req, res, next) => {
  try {
    await db.query("SELECT 1");
    res.json({ message: "Server and MySQL connection are working" });
  } catch (error) {
    next(error);
  }
});

app.get("/api/dashboard", async (req, res, next) => {
  try {
    const [[patients]] = await db.query("SELECT COUNT(*) AS total FROM patients");
    const [[doctors]] = await db.query("SELECT COUNT(*) AS total FROM doctors");
    const [[appointments]] = await db.query("SELECT COUNT(*) AS total FROM appointments");
    const [[pendingBills]] = await db.query(
      "SELECT COUNT(*) AS total FROM bills WHERE payment_status = 'Pending'"
    );

    res.json({
      patients: patients.total,
      doctors: doctors.total,
      appointments: appointments.total,
      pendingBills: pendingBills.total
    });
  } catch (error) {
    next(error);
  }
});

app.use("/api/patients", require("./routes/patients"));
app.use("/api/doctors", require("./routes/doctors"));
app.use("/api/departments", require("./routes/departments"));
app.use("/api/appointments", require("./routes/appointments"));
app.use("/api/bills", require("./routes/bills"));

app.use((error, req, res, next) => {
  console.error(error);
  if (error.code === "ER_NO_REFERENCED_ROW_2" || error.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(400).json({
      message: "This record is linked to another record. Check related IDs before changing or deleting it."
    });
  }
  res.status(500).json({ message: "Server error. Check MySQL settings and server terminal." });
});

app.listen(PORT, () => {
  console.log(`Hospital Management System running at http://localhost:${PORT}`);
});
