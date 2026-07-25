const { Expense } = require("./expense");
const { Role } = require("./role");
const { User } = require("./user");

User.hasMany(Expense, { foreignKey: "userId" });
Expense.belongsTo(User, { foreignKey: "userId" });

Role.hasMany(User, { foreignKey: "roleId" });
User.belongsTo(Role, { foreignKey: "roleId" });


module.exports = { User, Expense, Role }