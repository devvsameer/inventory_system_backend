import express from "express";
import pool from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

import cors from "cors"
const app = express();


//middlewares
const allowedOrigins = [
  "https://inventory-app-tau-ten.vercel.app",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());
app.use("/products", productRoutes);
app.use("/invoices", invoiceRoutes);
app.use("/dashboard", dashboardRoutes);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let DBConnectioncount = 0;

while (true) {
  try {
    const client = await pool.connect();
    console.log("Connected to the database");
    client.release();
    break;
  } catch (err) {
    DBConnectioncount++;
    console.error(`Connection attempt ${DBConnectioncount} failed:`, err.message);
    await sleep(3000);
  }
}

export default app;
