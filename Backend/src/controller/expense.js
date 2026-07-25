const { addExpenseService, updateExpenseService, getAllExpenseService, getExpenseByIdService, deleteExpenseService } = require("../service/expense");



const addExpense = async (req, res, next) => {
    try {
        console.log("req.userData", req.userData.id)
        let result = await addExpenseService(req.body, req.userData.id);
        return res.status(201).json({ result: result });
    }
    catch (error) {
        next(error)
    }
}

const updateExpense = async (req, res, next) => {
    try {

        let result = await updateExpenseService(req.params.id, req.body, req.userData.id);
        return res.status(200).json({ result: result });
    }
    catch (error) {
        next(error)
    }
}
const getAllExpense = async (req, res, next) => {
    try {
        console.log("req.userData", req.userData.id)
        let result = await getAllExpenseService(req.query, req.userData.id);
        return res.status(200).json({ result: result });
    }
    catch (error) {
        next(error)
    }
}

const getExpenseById = async (req, res, next) => {
    try {
        console.log("req.userData", req.userData.id)
        let result = await getExpenseByIdService(req.params.id, req.userData.id);
        return res.status(200).json({ result: result });
    }
    catch (error) {
        next(error)
    }
}
const deleteExpense = async (req, res, next) => {

    try {

        const result = await deleteExpenseService(
            req.params.id,
            req.userData.id
        );

        return res.status(204).json({ result: result });

    } catch (err) {

        next(err);

    }

};
module.exports = { addExpense, updateExpense, getAllExpense, getExpenseById, deleteExpense };