const { registrationService, loginService } = require("../service/auth");

const register = async (req, res, next) => {
    try {
        let result = await registrationService(req.body);
        return res.status(201).json({ result: result });
    }
    catch (error) {
        next(error)
    }
}


const login = async (req, res, next) => {
    try {
        let result = await loginService(req.body);
        return res.status(200).json({ result: result });
    }
    catch (error) {
        next(error)
    }
}

module.exports = { register, login }