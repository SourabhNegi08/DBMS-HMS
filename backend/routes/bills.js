const createCrudRouter = require("./createCrudRouter");

module.exports = createCrudRouter({
  table: "bills",
  idColumn: "bill_id",
  fields: ["patient_id", "amount", "bill_date", "payment_status", "description"],
  requiredFields: ["patient_id", "amount", "bill_date"]
});
