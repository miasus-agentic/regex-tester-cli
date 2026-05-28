#!/usr/bin/env node

// Simple test suite for regex-tester-cli

const { execSync } = require('child_process');
const chalk = require('chalk');

function test(description, command, expectedInOutput) {
  try {
    const output = execSync(command, { encoding: 'utf8', stdio: 'pipe' });
    
    if (output.includes(expectedInOutput)) {
      console.log(chalk.green('✓'), description);
      return true;
    } else {
      console.log(chalk.red('✗'), description);
      console.log(chalk.gray('  Expected output to contain:'), expectedInOutput);
      return false;
    }
  } catch (error) {
    console.log(chalk.red('✗'), description);
    console.log(chalk.gray('  Error:'), error.message);
    return false;
  }
}

console.log(chalk.cyan('\n━━━ Running Tests ━━━\n'));

let passed = 0;
let failed = 0;

// Test 1: Basic match
if (test(
  'Basic digit match',
  'node index.js -p "\\d+" -t "I have 42 apples"',
  '42'
)) {
  passed++;
} else {
  failed++;
}

// Test 2: Email pattern
if (test(
  'Email validation',
  'node index.js -p "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$" -t "user@example.com"',
  'Match found'
)) {
  passed++;
} else {
  failed++;
}

// Test 3: Replace mode
if (test(
  'Replace digits with X',
  'node index.js -p "\\d+" -t "I have 5 apples" -m replace -r "X"',
  'I have X apples'
)) {
  passed++;
} else {
  failed++;
}

// Test 4: Split mode
if (test(
  'Split by comma',
  'node index.js -p "," -t "apple,banana,orange" -m split',
  'apple'
)) {
  passed++;
} else {
  failed++;
}

// Test 5: Case insensitive flag
if (test(
  'Case insensitive match',
  'node index.js -p "hello" -t "HELLO world" -f i',
  'HELLO'
)) {
  passed++;
} else {
  failed++;
}

console.log(chalk.cyan('\n━━━ Test Results ━━━\n'));
console.log(chalk.green(`Passed: ${passed}`));
console.log(chalk.red(`Failed: ${failed}`));
console.log();

process.exit(failed > 0 ? 1 : 0);
