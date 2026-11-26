const createCrudRouter = require("./createCrudRouter");

module.exports = createCrudRouter({
  table: "departments",
  idColumn: "department_id",
  fields: ["department_name", "description"],
  requiredFields: ["department_name"]
});
