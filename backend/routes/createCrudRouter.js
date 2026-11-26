const express = require("express");

// Only use fixed table/column names defined by our own route files.
// User-provided values are always sent as SQL parameters.
function createCrudRouter({ table, idColumn, fields, requiredFields = [] }) {
  const router = express.Router();

  router.get("/", async (req, res, next) => {
    try {
      const [rows] = await req.db.query(`SELECT * FROM ${table} ORDER BY ${idColumn} DESC`);
      res.json(rows);
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      for (const field of requiredFields) {
        if (req.body[field] === undefined || req.body[field] === "") {
          return res.status(400).json({ message: `${field} is required` });
        }
      }

      const suppliedFields = fields.filter(field =>
        Object.prototype.hasOwnProperty.call(req.body, field)
      );

      if (suppliedFields.length === 0) {
        return res.status(400).json({ message: "No form data was supplied" });
      }

      const columns = suppliedFields.join(", ");
      const placeholders = suppliedFields.map(() => "?").join(", ");
      const values = suppliedFields.map(field => req.body[field]);

      const [result] = await req.db.query(
        `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`,
        values
      );

      res.status(201).json({ message: "Record added successfully", id: result.insertId });
    } catch (error) {
      next(error);
    }
  });

  router.put("/:id", async (req, res, next) => {
    try {
      const suppliedFields = fields.filter(field =>
        Object.prototype.hasOwnProperty.call(req.body, field)
      );

      if (suppliedFields.length === 0) {
        return res.status(400).json({ message: "No fields to update" });
      }

      const assignments = suppliedFields.map(field => `${field} = ?`).join(", ");
      const values = suppliedFields.map(field => req.body[field]);
      values.push(req.params.id);

      const [result] = await req.db.query(
        `UPDATE ${table} SET ${assignments} WHERE ${idColumn} = ?`,
        values
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Record not found" });
      }

      res.json({ message: "Record updated successfully" });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const [result] = await req.db.query(
        `DELETE FROM ${table} WHERE ${idColumn} = ?`,
        [req.params.id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Record not found" });
      }

      res.json({ message: "Record deleted successfully" });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = createCrudRouter;
