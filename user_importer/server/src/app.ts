import "reflect-metadata";
import "dotenv/config";
import express from "express";
import cors from "cors";
import routes from "./routes/routes";
import config from "./config";
import { errorHandler } from "./middlewares/error-handler";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", routes);
app.use("/uploads", express.static(config.paths.uploadsDir));
app.use(errorHandler);

export default app;