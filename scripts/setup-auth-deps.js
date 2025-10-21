// This script will install any missing dependencies needed for authentication

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('Checking and installing dependencies for authentication...');

// Get the package.json content
const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

// List of dependencies we need for authentication
const requiredDependencies = {
  '@supabase/supabase-js': '^2.0.0',
  'dotenv': '^16.0.0',
};

const dependenciesToInstall = [];

// Check if each dependency exists and needs to be updated
for (const [dep, version] of Object.entries(requiredDependencies)) {
  if (!packageJson.dependencies[dep]) {
    dependenciesToInstall.push(`${dep}@${version}`);
  }
}

// Install missing dependencies
if (dependenciesToInstall.length > 0) {
  console.log(`Installing missing dependencies: ${dependenciesToInstall.join(', ')}`);
  try {
    execSync(`npm install ${dependenciesToInstall.join(' ')}`, { stdio: 'inherit' });
    console.log('Dependencies installed successfully');
  } catch (error) {
    console.error('Failed to install dependencies:', error.message);
    process.exit(1);
  }
} else {
  console.log('All required dependencies are already installed');
}

console.log('\nAuthentication setup is complete!');
console.log('Please make sure to configure your Supabase credentials in the .env file.');
console.log('See SUPABASE_AUTH_SETUP.md for detailed instructions.');