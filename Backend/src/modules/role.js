const { DataTypes } = require("sequelize");
const { sequelize } = require("../../db/config");

const Role = sequelize.define("Role", {

    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
        unique: true
    },

    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    desciption: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
},
    {
        timestamps: true
    })

module.exports = { Role }