const fs = require("fs");
const path = require("path");
const {paths} = require("../config");

function removeFile(picture, callback) {
    if (picture.startsWith("http")) {
        callback();
    }
    else {
        const filePath = path.join(paths.uploadsDir, path.basename(picture));
        fs.unlink(filePath, () => {
            callback();
        });
    }
}

module.exports = {removeFile};