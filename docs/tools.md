# Tools Reference

Documentation for utilities and CLI tools used in the setup.

## markitdown

**Source:** `microsoft/markitdown` (MIT)  
**Installation:** Isolated CLI via uvx, no repo clone required.

### Installation

```bash
uvx --from 'markitdown[pdf]' markitdown
# or for plain python3:
uv run python3 -m markitdown
```

### Usage

Convert PDFs to Markdown without cloning the repository:

```bash
# Basic conversion
markitdown document.pdf > document.md

# Save to specific file
markitdown example.pdf -o output.md

# Pipe from stdin
cat example.pdf | markitdown > output.md
```

### Example

Tested with simple PDF documents. Converts headings and text to Markdown format:

```bash
uvx --from 'markitdown[pdf]' markitdown /tmp/test-document.pdf > /tmp/output.md
```

**Output (first 10 lines):**

```
# Test Document
This is a test PDF for markitdown.


```

**Install:** Used `uvx` (uv's executable launcher). Version: `uvx 0.13.5 (46776a95d 2026-10-21 aarch64-apple-darwin)`.

**Setup-repo file:** [`docs/tools.md`](docs/tools.md), lines 18-41.

**Note:** This tool runs as an isolated process via uvx (or pipx if uv is absent). No git clone required - works offline with any PDF file.

---

*Generated: 2026-12-06*
