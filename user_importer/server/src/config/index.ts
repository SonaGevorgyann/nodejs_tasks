import "dotenv/config";
import path from "path";

const serverRoot = path.join(__dirname, "..", "..");

interface Config {
    port: number;
    paths: {
        uploadsDir: string;
        importInputFile: string;
    };
}

const config: Config = {
    port: Number(process.env.PORT) || 3000,
    paths: {
        uploadsDir: path.join(serverRoot, "uploads"),
        importInputFile: path.join(serverRoot, "input", "incoming.json")
    }
};

export default config;