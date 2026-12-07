const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const scratch = path.resolve(root, '..');
const backupDir = path.join(scratch, 'nastroblu-crm-backup-pre-refactor');
const dbSource = path.join(root, 'backend', 'data', 'nastroblu_crm.db');
const dbBackup = path.join(root, 'backend', 'data', 'nastroblu_crm.db.backup-20261127');

console.log('1. Creating database copy...');
if (fs.existsSync(dbSource)) {
  fs.copyFileSync(dbSource, dbBackup);
  console.log('Database backed up to:', dbBackup);
}

console.log('2. Creating full project checkpoint copy...');
if (fs.existsSync(backupDir)) {
  fs.rmSync(backupDir, { recursive: true, force: true });
}
fs.mkdirSync(backupDir, { recursive: true });

fs.cpSync(root, backupDir, {
  recursive: true,
  filter: (src) => !src.includes('node_modules') && !src.includes('.git')
});
console.log('Project backed up to:', backupDir);

console.log('3. Creating zip archive checkpoint...');
const zipDest = path.join(scratch, 'checkpoint_pre_nastroblu_audit.zip');
try {
  execSync(`powershell -Command "$ProgressPreference = 'SilentlyContinue'; Compress-Archive -Path '${backupDir}\\*' -DestinationPath '${zipDest}' -Force"`, { stdio: 'inherit' });
  console.log('Archive created at:', zipDest);
} catch (e) {
  console.warn('Zip creation note:', e.message);
}
