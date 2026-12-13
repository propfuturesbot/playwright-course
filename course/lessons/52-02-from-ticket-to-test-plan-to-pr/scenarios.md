# Scenarios for the CSV export story

Written by the agent from the ticket; format: 47.7
`SCENARIO-FORMAT.md`. A person approves rows before any code.

| id | priority | type | steps | expected | approved |
|----|----------|------|-------|----------|----------|
| CSV-01 | P1 | happy | 1. Sign in as manager 2. Open /customers 3. Click "Export CSV" | `customers.csv` downloads: header plus 60 rows (all pages, not 10) | yes |
| CSV-02 | P2 | edge | 1. Search "Avery" 2. Export | Only matching customers in the file | yes |
| CSV-03 | P3 | edge | Export twice quickly | Two identical files | no: not worth a test |
