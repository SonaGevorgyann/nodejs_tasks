const ImportJob = require("../jobs/import-job");
const audit = require("../models/audit-state");
const { registerListeners } = require("../utils/import-listeners");
const { paths } = require("../config");



let running = false;

function runImport(callback) {

    if(running) {
        callback(new AppError(409, "Import already running"));
    }
    else {
        running = true;
        audit.reset();
        const job = new ImportJob(paths.importInputFile, paths.importOutputFile);
    
        registerListeners(job, (error, auditPath) => {
            running = false;
            callback(error, auditPath);
        });

        job.start();
    }
}

module.exports = { runImport };