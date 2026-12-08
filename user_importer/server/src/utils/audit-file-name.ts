const AUDIT_FILE_SUFFIX = "-audit.json";

export function buildAuditFileName(timestamp: number): string {
    return `${timestamp}${AUDIT_FILE_SUFFIX}`;
}

export function isAuditFileName(fileName: string): boolean {
    return typeof fileName === "string" && fileName.endsWith(AUDIT_FILE_SUFFIX);
}

export function extractTimestamp(fileName: string): string {
    return fileName.slice(0, -AUDIT_FILE_SUFFIX.length);
}
