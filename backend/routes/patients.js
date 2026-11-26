const createCrudRouter = require("./createCrudRouter");

module.exports = createCrudRouter({
  table: "patients",
  idColumn: "patient_id",
  fields: ["full_name", "age", "gender", "phone", "address"],
  requiredFields: ["full_name"]
});
