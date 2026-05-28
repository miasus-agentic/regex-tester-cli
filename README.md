# Regex Tester CLI

A fast, interactive command-line tool for testing regular expressions with real-time feedback and match highlighting.

## Features

- 🎯 Test regex patterns against input text instantly
- 🌈 Color-coded match highlighting
- 📊 Show all matches with capture groups
- 🔄 Support for common regex flags (case-insensitive, multiline, global)
- 📝 Multiple test modes: match, search, replace, split
- 💾 Save and load regex patterns for reuse

## Installation

```bash
npm install -g regex-tester-cli
```

Or use directly with npx:

```bash
npx regex-tester-cli
```

## Usage

### Interactive Mode

```bash
regex-tester
```

### Quick Test

```bash
regex-tester -p "\d{3}-\d{4}" -t "Call me at 555-1234"
```

### Replace Mode

```bash
regex-tester -p "\d+" -t "I have 5 apples and 3 oranges" -r "X"
# Output: I have X apples and X oranges
```

### Options

- `-p, --pattern <regex>` - Regular expression pattern
- `-t, --text <string>` - Input text to test against
- `-f, --flags <flags>` - Regex flags (i, g, m, s, u, y)
- `-m, --mode <mode>` - Test mode: match, search, replace, split
- `-r, --replacement <string>` - Replacement string (for replace mode)
- `--save <name>` - Save pattern for later use
- `--load <name>` - Load saved pattern

## Examples

### Email Validation

```bash
regex-tester -p "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$" -t "user@example.com"
```

### Extract URLs

```bash
regex-tester -p "https?://[^\s]+" -t "Visit https://example.com for more info" -f g
```

### Phone Number Formatting

```bash
regex-tester -p "(\d{3})(\d{3})(\d{4})" -t "5551234567" -r "($1) $2-$3"
# Output: (555) 123-4567
```

## License

MIT
