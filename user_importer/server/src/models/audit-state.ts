interface AuditData {
    timestamp: number;
    imported: number;
    skipped: number;
}

const audit = {
    imported: 0,
    skipped: 0,

    incrementImported(): void {
        this.imported++;
    },

    incrementSkipped(): void {
        this.skipped++;
    },

    toData(timestamp: number): AuditData {
        return {
            timestamp,
            imported: this.imported,
            skipped: this.skipped
        };
    },

    reset(): void {
        this.imported = 0;
        this.skipped = 0;
    }
};

export default audit;