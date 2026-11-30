const multer = require("multer");
const fs = require("fs");
const path = require("path");

const { paths } = require("../config");
const { AppError } = require("./error-handler");

fs.mkdirSync(paths.uploadsDir, { recursive: true });

const fileStorage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, paths.uploadsDir);
    },

    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname);
        const filename = Date.now() + extension;

        callback(null, filename);
    }
});


function fileFilter(req, file, callback) {
    if (file.mimetype.startsWith("image/")) {
        callback(null, true);
        return;
    }

    callback(new AppError(400, "Only image files are allowed"));
}


const upload = multer({
    storage: fileStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

module.exports = upload;