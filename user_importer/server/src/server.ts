import "reflect-metadata";
import "dotenv/config";
import express from "express";
import cors from "cors";
import routes from "./routes/routes";
import config from "./config";
const { port, paths } = config;
import { errorHandler } from "./middlewares/error-handler";
import { AppDataSource } from "./data-source";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", routes);
app.use("/uploads", express.static(paths.uploadsDir));

app.use(errorHandler);

// app.listen(port, () => {
//     console.log(`API running at http://localhost:${port}`);
// });

AppDataSource.initialize()
  .then(() => {
    app.listen(port, () => {
      console.log(`API running at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
    process.exit(1);
  });

