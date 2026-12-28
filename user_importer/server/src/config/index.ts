import "dotenv/config";
import path from "path";

const serverRoot = path.join(__dirname, "..", "..");

interface Config {
    port: number;
    paths: {
        uploadsDir: string;
    };
}

const config: Config = {
    port: Number(process.env.PORT) || 3000,
    paths: {
        uploadsDir: path.join(serverRoot, "uploads"),
    },
};

export default config;