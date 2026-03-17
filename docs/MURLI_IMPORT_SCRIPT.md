# Murli Import Script

Use this when you have a raw Murli `.txt` file and want app-ready JSON for the admin import.

## Command

```bash
node scripts/convert-murli.mjs <input.txt> --date YYYY-MM-DD --output output.json
```

Example:

```bash
node scripts/convert-murli.mjs murlis/a.txt --date 2026-03-17 --output murlis/a.json
```

If you want the generated JSON to already be marked live:

```bash
node scripts/convert-murli.mjs murlis/a.txt --date 2026-03-17 --output murlis/a.json --published
```

## What It Produces

The script outputs the same shape that the admin Murli importer accepts:

- `murliDate`
- `title`
- `isPublished`
- `fullText`
- `cards`
- `quickRead`
- `insights`

## Suggested Workflow

1. Put the raw file inside [murlis](/Users/pushpraj/Desktop/MURLI/murli-flow-main/murlis)
2. Run the script
3. Open the generated `.json`
4. In admin, go to Murli and upload or paste that JSON
5. Review quickly and save

## Notes

- The script understands the current Murli text structure used in [a.txt](/Users/pushpraj/Desktop/MURLI/murli-flow-main/murlis/a.txt)
- It automatically:
  - splits the main body into balanced cards
  - creates quick-read cards
  - fills a starter insights block
- If a future Murli has a different raw format, the parser may need a small tweak
