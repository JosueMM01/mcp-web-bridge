import fs from 'fs';
import path from 'path';

const distPath = path.resolve(process.cwd(), 'dist');

function checkFileForCSP(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  if (content.includes('eval(') || content.includes('new Function(')) {
    console.error(`CSP Violation found in ${filePath}`);
    process.exit(1);
  }
}

function traverse(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.js')) {
      checkFileForCSP(fullPath);
    }
  }
}

if (fs.existsSync(distPath)) {
  traverse(distPath);
  console.log('CSP Check Passed: No eval() or new Function() found.');
} else {
  console.log('Skipping CSP check: dist folder not found.');
}
