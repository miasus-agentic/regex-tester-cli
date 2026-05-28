#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');
const os = require('os');

const CONFIG_DIR = path.join(os.homedir(), '.regex-tester');
const PATTERNS_FILE = path.join(CONFIG_DIR, 'patterns.json');

// Ensure config directory exists
if (!fs.existsSync(CONFIG_DIR)) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

// Load saved patterns
function loadPatterns() {
  if (fs.existsSync(PATTERNS_FILE)) {
    return JSON.parse(fs.readFileSync(PATTERNS_FILE, 'utf8'));
  }
  return {};
}

// Save pattern
function savePattern(name, pattern, flags) {
  const patterns = loadPatterns();
  patterns[name] = { pattern, flags };
  fs.writeFileSync(PATTERNS_FILE, JSON.stringify(patterns, null, 2));
  console.log(chalk.green(`✓ Pattern saved as "${name}"`));
}

// Highlight matches in text
function highlightMatches(text, matches) {
  if (!matches || matches.length === 0) {
    return text;
  }

  let result = '';
  let lastIndex = 0;

  matches.forEach(match => {
    const start = match.index;
    const end = start + match[0].length;
    
    result += text.substring(lastIndex, start);
    result += chalk.bgYellow.black(match[0]);
    lastIndex = end;
  });

  result += text.substring(lastIndex);
  return result;
}

// Test regex pattern
function testRegex(pattern, text, flags, mode, replacement) {
  try {
    const regex = new RegExp(pattern, flags);
    
    console.log(chalk.cyan('\n━━━ Regex Tester ━━━\n'));
    console.log(chalk.gray('Pattern:'), chalk.white(pattern));
    console.log(chalk.gray('Flags:'), chalk.white(flags || 'none'));
    console.log(chalk.gray('Mode:'), chalk.white(mode));
    console.log(chalk.gray('Input:'), chalk.white(text));
    console.log();

    switch (mode) {
      case 'match': {
        const matches = [...text.matchAll(new RegExp(pattern, flags.includes('g') ? flags : flags + 'g'))];
        
        if (matches.length === 0) {
          console.log(chalk.red('✗ No matches found'));
        } else {
          console.log(chalk.green(`✓ Found ${matches.length} match(es):\n`));
          
          matches.forEach((match, i) => {
            console.log(chalk.yellow(`Match ${i + 1}:`), chalk.white(match[0]));
            
            if (match.length > 1) {
              console.log(chalk.gray('  Capture groups:'));
              for (let j = 1; j < match.length; j++) {
                console.log(chalk.gray(`    $${j}:`), chalk.white(match[j]));
              }
            }
            console.log();
          });

          console.log(chalk.gray('Highlighted text:'));
          console.log(highlightMatches(text, matches));
        }
        break;
      }

      case 'search': {
        const match = regex.exec(text);
        
        if (!match) {
          console.log(chalk.red('✗ No match found'));
        } else {
          console.log(chalk.green('✓ Match found at index'), chalk.white(match.index));
          console.log(chalk.yellow('Matched text:'), chalk.white(match[0]));
          
          if (match.length > 1) {
            console.log(chalk.gray('\nCapture groups:'));
            for (let i = 1; i < match.length; i++) {
              console.log(chalk.gray(`  $${i}:`), chalk.white(match[i]));
            }
          }
        }
        break;
      }

      case 'replace': {
        if (!replacement) {
          console.log(chalk.red('✗ Replacement string required for replace mode'));
          process.exit(1);
        }
        
        const result = text.replace(regex, replacement);
        console.log(chalk.green('✓ Replacement result:\n'));
        console.log(chalk.white(result));
        break;
      }

      case 'split': {
        const parts = text.split(regex);
        console.log(chalk.green(`✓ Split into ${parts.length} part(s):\n`));
        
        parts.forEach((part, i) => {
          console.log(chalk.yellow(`Part ${i + 1}:`), chalk.white(part));
        });
        break;
      }

      default:
        console.log(chalk.red('✗ Invalid mode'));
        process.exit(1);
    }

    console.log();

  } catch (error) {
    console.log(chalk.red('\n✗ Invalid regex pattern:'), error.message);
    process.exit(1);
  }
}

// CLI setup
program
  .name('regex-tester')
  .description('Fast, interactive CLI tool for testing regular expressions')
  .version('1.0.0');

program
  .option('-p, --pattern <regex>', 'Regular expression pattern')
  .option('-t, --text <string>', 'Input text to test against')
  .option('-f, --flags <flags>', 'Regex flags (i, g, m, s, u, y)', '')
  .option('-m, --mode <mode>', 'Test mode: match, search, replace, split', 'match')
  .option('-r, --replacement <string>', 'Replacement string (for replace mode)')
  .option('--save <name>', 'Save pattern for later use')
  .option('--load <name>', 'Load saved pattern');

program.parse();

const options = program.opts();

// Handle load pattern
if (options.load) {
  const patterns = loadPatterns();
  if (patterns[options.load]) {
    options.pattern = patterns[options.load].pattern;
    options.flags = patterns[options.load].flags;
    console.log(chalk.green(`✓ Loaded pattern "${options.load}"`));
  } else {
    console.log(chalk.red(`✗ Pattern "${options.load}" not found`));
    process.exit(1);
  }
}

// Validate required options
if (!options.pattern || !options.text) {
  console.log(chalk.red('✗ Both --pattern and --text are required'));
  program.help();
}

// Test the regex
testRegex(options.pattern, options.text, options.flags, options.mode, options.replacement);

// Save pattern if requested
if (options.save) {
  savePattern(options.save, options.pattern, options.flags);
}
