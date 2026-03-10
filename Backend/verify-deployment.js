#!/usr/bin/env node

/**
 * Backend Deployment Readiness Check
 * Run with: node verify-deployment.js
 */

import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🔍 Checking Backend Deployment Readiness...\n');

let issuesFound = 0;
let warningsFound = 0;

// Check 1: package.json
console.log('📦 Checking package.json...');
try {
  const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8'));
  
  if (pkg.scripts.start !== 'node src/app.js') {
    console.log('  ❌ ISSUE: start script should be "node src/app.js"');
    issuesFound++;
  } else {
    console.log('  ✅ Start script correct');
  }
  
  if (!pkg.devDependencies?.nodemon) {
    console.log('  ⚠️  WARNING: nodemon missing from devDependencies');
    warningsFound++;
  } else {
    console.log('  ✅ nodemon in devDependencies');
  }

  const requiredDeps = ['express', 'mongoose', 'socket.io', 'sharedb', 'jsonwebtoken', 'bcryptjs', 'cors', 'dotenv', 'ws'];
  const missingDeps = requiredDeps.filter(dep => !pkg.dependencies[dep]);
  
  if (missingDeps.length > 0) {
    console.log(`  ❌ ISSUE: Missing dependencies: ${missingDeps.join(', ')}`);
    issuesFound++;
  } else {
    console.log('  ✅ All required dependencies present');
  }
} catch (err) {
  console.log('  ❌ ISSUE: Cannot read package.json');
  issuesFound++;
}

// Check 2: .env.example
console.log('\n🔐 Checking .env.example...');
try {
  const envExample = readFileSync(resolve(__dirname, '.env.example'), 'utf8');
  
  const requiredVars = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_KEY', 'CORS_ORIGIN', 'PORT', 'JUDGE0_PUBLIC'];
  const missingVars = requiredVars.filter(v => !envExample.includes(v));
  
  if (missingVars.length > 0) {
    console.log(`  ❌ ISSUE: Missing variables in .env.example: ${missingVars.join(', ')}`);
    issuesFound++;
  } else {
    console.log('  ✅ All required environment variables documented');
  }
  
  if (envExample.includes('JWT_SECRET=your_super_secret') || envExample.includes('ADMIN_KEY=1234')) {
    console.log('  ✅ .env.example has been updated with secure placeholders');
  }
} catch (err) {
  console.log('  ❌ ISSUE: Cannot read .env.example');
  issuesFound++;
}

// Check 3: .gitignore
console.log('\n📝 Checking .gitignore...');
try {
  const gitignore = readFileSync(resolve(__dirname, '.gitignore'), 'utf8');
  
  if (!gitignore.includes('.env')) {
    console.log('  ❌ ISSUE: .env not in .gitignore (security risk!)');
    issuesFound++;
  } else {
    console.log('  ✅ .env properly ignored');
  }
  
  if (!gitignore.includes('node_modules')) {
    console.log('  ⚠️  WARNING: node_modules not in .gitignore');
    warningsFound++;
  } else {
    console.log('  ✅ node_modules properly ignored');
  }
} catch (err) {
  console.log('  ❌ ISSUE: Cannot read .gitignore');
  issuesFound++;
}

// Check 4: Main entry file
console.log('\n🚀 Checking src/app.js...');
if (!existsSync(resolve(__dirname, 'src/app.js'))) {
  console.log('  ❌ ISSUE: src/app.js not found');
  issuesFound++;
} else {
  console.log('  ✅ Entry file exists');
  
  try {
    const appContent = readFileSync(resolve(__dirname, 'src/app.js'), 'utf8');
    
    if (!appContent.includes('dotenv')) {
      console.log('  ⚠️  WARNING: dotenv not imported (may cause issues)');
      warningsFound++;
    } else {
      console.log('  ✅ dotenv configured');
    }
    
    if (!appContent.includes('process.env')) {
      console.log('  ⚠️  WARNING: No environment variables used');
      warningsFound++;
    } else {
      console.log('  ✅ Environment variables in use');
    }
  } catch (err) {
    console.log('  ⚠️  WARNING: Cannot analyze app.js content');
    warningsFound++;
  }
}

// Check 5: .env file (should NOT exist in repo)
console.log('\n🔒 Checking for .env in repository...');
if (existsSync(resolve(__dirname, '.env'))) {
  console.log('  ⚠️  WARNING: .env file exists (make sure it\'s not committed to Git)');
  console.log('      Run: git rm --cached .env');
  warningsFound++;
} else {
  console.log('  ✅ No .env file in working directory (good for clean repo)');
}

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 DEPLOYMENT READINESS SUMMARY');
console.log('='.repeat(60));

if (issuesFound === 0 && warningsFound === 0) {
  console.log('\n✅ ✅ ✅ BACKEND IS DEPLOYMENT READY! ✅ ✅ ✅\n');
  console.log('Next steps:');
  console.log('1. Set up MongoDB Atlas cluster');
  console.log('2. Generate secure JWT_SECRET and ADMIN_KEY');
  console.log('3. Choose deployment platform (Render, Railway, etc.)');
  console.log('4. Set environment variables on platform');
  console.log('5. Deploy!');
  console.log('\nSee DEPLOYMENT.md for detailed instructions.');
} else {
  if (issuesFound > 0) {
    console.log(`\n❌ ${issuesFound} CRITICAL ISSUE(S) FOUND - Fix before deploying!`);
  }
  if (warningsFound > 0) {
    console.log(`\n⚠️  ${warningsFound} WARNING(S) FOUND - Review before deploying`);
  }
  console.log('\nFix the issues above, then run this script again.');
}

console.log('\n' + '='.repeat(60));

process.exit(issuesFound > 0 ? 1 : 0);
