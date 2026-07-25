const { serialize } = require("node:v8");
const { User, Expense } = require("../modules");
const { error } = require("node:console");
const { Op } = require("sequelize");

const addExpenseService = async (body, userId) => {
    if (!body) {
        throw new Error("Please provide all the details")
    }
    let titleExists = await Expense.findOne({
        where: {
            title: body.title
        }
    })
    if (titleExists) {
        throw new Error("Please provide new title to avoid conflict ")
    }
    let expense = await Expense.create({
        title: body.title,
        amount: body.amount,
        description: body.description,
        ExpenseDate: body.ExpenseDate,
        userId
    })

    if (!expense) {
        let error = new Error("Something went wrong");
        error.statusCode = 500
        return error
    }
    return {
        success: true,
        message: "Expense added successfully",
        result: expense
    }

}

// const getAllExpenseService = async ( userId) => {


//     let expense = await Expense.findAll({
//         where: {
//             userId: userId
//         }
//     })
//     if (!expense || expense.length == 0) {
//         return "No any expense found"
//     }
//     return {
//         success: true,
//         message: "All Expense Feteched",
//         result: expense

//     }

// }

const getAllExpenseService = async (query, userId) => {

    let {
        search = ""

    } = query;


    const whereCondition = {
        userId
    };

    if (search) {
        whereCondition.title = {
            [Op.iLike]: `%${search}%`
        };
    }


    const { rows, count } = await Expense.findAndCountAll({
        where: whereCondition,
    });

    return {

        success: true,
        totalRecords: count,
        data: rows

    };

};


const getExpenseByIdService = async (id, userId) => {
    let expenseExist = await Expense.findOne({
        where: {
            id: id,
            userId: userId
        }
    })
    if (!expenseExist) {
        let error = new Error("No expense found")
        error.statusCode = 400
        throw error
    }
    return {
        success: true,
        message: "Expense Fetched Successfully",
        result: expenseExist
    }
}

const updateExpenseService = async (id, body, userId) => {
    let expenseExist = await Expense.findOne({
        where: {
            id: id,
            userId: userId
        }
    })
    if (!expenseExist) {
        let error = new Error("Expense not found");
        error.statusCode = 400
        throw error
    }
    let result = await expenseExist.update({
        title: body.title,
        amount: body.amount,
        description: body.description,
        ExpenseDate: body.ExpenseDate,
    })


    return {
        success: true,
        message: "Expense Updated successfully",
        result: result

    }
}

const deleteExpenseService = async (id, userId) => {

    const expense = await Expense.findOne({

        where: {
            id,
            userId
        }

    });

    if (!expense) {

        const error = new Error("Expense not found");
        error.statusCode = 404;
        throw error;

    }

    await expense.destroy();

    return {

        success: true,
        message: "Expense deleted successfully"

    };

};

module.exports = { addExpenseService, updateExpenseService, getAllExpenseService, getExpenseByIdService, deleteExpenseService }