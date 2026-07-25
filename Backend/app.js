const express = require("express");
const { dbConnection } = require("./db/config");
const { errorHandler } = require("./src/middleware/errorHandler");
const morgan = require("morgan")
const app = express();
const cors = require('cors');

require("dotenv").config();
app.use(cors());
const authRoutes = require("./src/routes/auth")
const expenseRoute = require("./src/routes/expense")

let port = process.env.PORT || 3000
app.use(express.json());
app.use(morgan("dev"));

dbConnection();

app.use("/api/auth", authRoutes);
app.use("/api/expense", expenseRoute);


app.use(errorHandler)

app.listen(port, () => {
    console.log(`App listening on ${port}`);
})