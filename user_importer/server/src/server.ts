import app from "./app";
import config from "./config";
import { AppDataSource } from "./data-source";

AppDataSource.initialize()
    .then(() => {
        app.listen(config.port, () => {
            console.log(`API running at http://localhost:${config.port}`);
        });
    })
    .catch((err) => {
        console.error("Database connection failed:", err);
        process.exit(1);
    });