const createCrudRouter = require("./createCrudRouter");

module.exports = createCrudRouter({
  table: "appointments",
  idColumn: "appointment_id",
  fields: ["patient_id", "doctor_id", "appointment_date", "appointment_time", "status"],
  requiredFields: ["patient_id", "doctor_id", "appointment_date", "appointment_time"]
});
