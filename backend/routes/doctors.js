const createCrudRouter = require("./createCrudRouter");

module.exports = createCrudRouter({
  table: "doctors",
  idColumn: "doctor_id",
  fields: ["full_name", "specialization", "phone", "department_id"],
  requiredFields: ["full_name", "specialization"]
});
