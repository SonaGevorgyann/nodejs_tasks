const audit = require("../models/audit-state");
const auditModel = require("../models/audit.model");
const { buildAuditFileName } = require("../utils/audit-file-name");

function logStarted() {
    console.log("Import started");
}

function logAccepted(record) {
    console.log("EVENT: Accepted:", record);
}

function logSkipped(record, reason) {
    console.log("EVENT: Skipped:", record, "-", reason);
}

function logSummary() {
    console.log(`Imported ${audit.imported}, skipped ${audit.skipped}`);
}

function logAuditSaved(auditPath) {
    console.log("Audit saved:", auditPath);
}


function saveAudit(callback) {
    const timestamp = Date.now();
    const fileName = buildAuditFileName(timestamp);
    const auditData = audit.toData(timestamp);

    auditModel.save(fileName, auditData, callback);
}

function handleCompleted(finish) {
    logSummary();

    saveAudit((error, auditPath) => {
        if (error) {
            console.error("Import failed:", error.message);
            finish(error);
        }
        else {
            logAuditSaved(auditPath);
            finish(null, auditPath);
        }
    });
}

function registerListeners(job, done) {
    let finished = false;

    function finish(error, result) {
        if (!finished) {
            finished = true;
            done(error, result);
        }
    }

    job.on("started", logStarted);
    job.on("accepted", logAccepted);
    job.on("skipped", logSkipped);
    job.on("accepted", () => audit.incrementImported());
    job.on("skipped", () => audit.incrementSkipped());
    job.on("completed", () => handleCompleted(finish));
    job.on("error", (error) => {
        console.error("Import failed:", error.message);
        finish(error);
    });
}

module.exports = { registerListeners };