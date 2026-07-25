const { DataTypes } = require("sequelize");
const { sequelize } = require("../../db/config");
const bcrypt = require("bcrypt")
const User = sequelize.define("User", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
        unique: true
    },
    userName: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },

    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }
    ,
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },

    fullName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    roleId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }


}, {
    timestamps: true
})

User.beforeCreate(async (user) => {
    user.password = await bcrypt.hash(user.password, 10)
})

User.beforeUpdate(async (user) => {
    if (user.changed("password")) {
        user.password = await bcrypt.hash(user.password, 10)
    }
})

module.exports = { User }