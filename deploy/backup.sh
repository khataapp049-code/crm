#!/bin/bash
# Nastro Blu CRM Automated Database Backup Script
# Place in /etc/cron.daily/nastroblu-crm-backup

BACKUP_DIR="/var/backups/nastroblu-crm"
DATE=$(date +"%Y%m%d_%H%M%S")
DB_FILE="/var/lib/docker/volumes/nastroblu-crm_crm-data/_data/nastroblu_crm.db"

mkdir -p "$BACKUP_DIR"

if [ -f "$DB_FILE" ]; then
    echo "Creating backup of Nastro Blu CRM Database..."
    # Perform clean SQLite online vacuum copy
    sqlite3 "$DB_FILE" ".backup '$BACKUP_DIR/nastroblu_crm_$DATE.db'"
    gzip -9 "$BACKUP_DIR/nastroblu_crm_$DATE.db"
    
    # Keep only the last 30 daily backups
    find "$BACKUP_DIR" -type f -name "*.db.gz" -mtime +30 -exec rm {} \;
    echo "Backup completed: $BACKUP_DIR/nastroblu_crm_$DATE.db.gz"
else
    echo "Error: Database file not found at $DB_FILE"
    exit 1
fi
