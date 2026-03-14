import express from "express";
import dotenv from "dotenv";
import routes from "./route.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use("/", routes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on ${process.env.PORT}`);
});