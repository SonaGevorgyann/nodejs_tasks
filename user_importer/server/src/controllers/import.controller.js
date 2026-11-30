
const { runImport } = require("../services/import-service");


function startImport(callback) {
    runImport(callback);
}

module.exports = {  startImport };