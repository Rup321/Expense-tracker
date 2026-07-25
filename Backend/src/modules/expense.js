const { DataTypes } = require("sequelize");
const { sequelize } = require("../../db/config");

const Expense = sequelize.define("Expense", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
        unique: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    amount: {
        type: DataTypes.DECIMAL(10,2),
        allowNull: false
    },
    ExpenseDate: {
        type: DataTypes.DATE,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }

}, {
    timestamps: true
})

// Expense.sync({
//     alter
//         : true
// })
module.exports = { Expense }