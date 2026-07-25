const { User, Role } = require("../modules");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
require("dotenv").config()

const registrationService = async (body) => {
    if (!body) {
        let error = new Error("Please provide valid deatails");
        error.statusCode = 400
        return error
    }
    let EmailExists = await User.findOne({
        where: {
            email: body.email
        }
    })
    if (EmailExists) {
        throw new Error("Email already exists please login")
    }
    // let roleExists = await Role.findByPk(body.roleId);
    // if (!roleExists) {
    //     let role = await Role.create({
    //         name: "User",
    //         desciption: "default role for now"
    //     });
    //     body.roleId = role.id;
    // }
    let roleExists = await Role.findOne({
        where: {
            name: "User"
        }
    })
    if (!roleExists) {
        let role = await Role.create({
            name: "User",
            desciption: "default role for now"
        });
        body.roleId = role.id
    }
    else {
        body.roleId = roleExists.id
    }


    let userNameExists = await User.findOne({
        where: {
            userName: body.userName
        }
    });
    if (userNameExists) {
        let error = new Error("UserName already exists please choose another userName");
        error.statusCode = 400;
        throw error;
    }
    let user = await User.create({
        userName: body.userName,
        email: body.email,
        password: body.password,
        roleId: body.roleId,
        fullName: body.fullName || body.fullname || ""
    });
    return {
        success: true,
        message: `${body.email} Registerd successfully`,
        result: user
    }
}


const loginService = async (body) => {
    let EmailExists = await User.findOne({
        where: {
            email: body.email
        }
    })
    if (!EmailExists) {
        let error = new Error("Invalid email or password");
        error.statusCode = 400
        return err
    }
    let passwordCheck = await bcrypt.compare(body.password, EmailExists.password);
    if (!passwordCheck) {
        let error = new Error("Invalid email or password");
        error.statusCode = 400
        return err
    }
    let token = await jwt.sign({ id: EmailExists.id, roleId: EmailExists.roleId, email: body.email }, process.env.SECREAT_KEY, { expiresIn: "1h" });

    if (!token) {
        let error = new Error("Internal server error");
        error.statusCode = 500
        return error
    }

    return {
        success: true,
        message: "Login Successfully",
        result: {
            token: token,
            userId: EmailExists.id,
            email: body.email
        }
    }
}

module.exports = { registrationService, loginService }