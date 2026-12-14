# Adding fatawa to the website

The fatawa are stored in `public/data/fatwas.json`. Nobody needs to edit it by hand.

1. Send `docs/Fatwa-Template.xlsx` to the Jamiat. They fill in one fatwa per row.
2. When it comes back, open it in Excel and go to **File → Save As → CSV UTF-8 (Comma delimited)**.
   Save only the **Fatawa** sheet.
3. Run:

   ```bash
   node scripts/import-fatwas.mjs path/to/fatawa.csv
   ```

   The script checks every row first. If anything is wrong (empty required field,
   unknown category, bad date, duplicate number), it prints the row numbers and writes nothing.
4. Commit the updated `public/data/fatwas.json` and `public/sitemap-fatwa.xml`, then deploy.

To add a new category, add it to `FATWA_CATEGORIES` in `src/data/fatwa.ts`,
to `CATEGORIES` in `scripts/import-fatwas.mjs`, and to the **Lists** sheet of the template.

When the backend is ready, the same JSON shape can be served from an API instead:
change `FATWA_DATA_URL` in `src/data/fatwa.ts`.
