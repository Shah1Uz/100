// Vercel build script
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('Building frontend for Vercel...');

try {
  // Run Vite build
  execSync('vite build', { stdio: 'inherit' });
  
  console.log('Frontend build completed successfully!');
  
  // Create .vercelignore if not exists
  const vercelIgnore = `
node_modules
.git
.env
.env.local
server
src
public
*.log
`;
  
  fs.writeFileSync('.vercelignore', vercelIgnore.trim());
  console.log('Created .vercelignore file');
  
} catch (error) {
  console.error('Build failed:', error.message);
  process.exit(1);
}