# MEP Works Progress Dashboard

Management summary + work-point finder for all MEP contractor checklists (Waterproofing, Fire Fighting, Electrical, Plumbing, HVAC).

**Data:** Google Drive folder https://drive.google.com/drive/folders/1He6EWGGWdvQkshhUY7Xy8P13Ofmpheld
Each sheet is downloaded live when the page opens (and every 2 min). Sheets must be shared *Anyone with the link → Viewer*.

## Run locally
Double-click `start-dashboard.bat` (opens http://localhost:48611). Needs internet for the live data.

## Add / change a contractor sheet
Edit `sources.js` – one line per sheet (`disc`, `name`, sheet `id`). All tabs are read automatically.

## How tabs are read
`mep-parser.js` detects the layout (flats×stages or stages×flats), reads Done / Pending / WIP / Hold / N/A, % and dates.
Empty cells inside a checklist count as pending (toggle on the Data Sources tab). Dates count as in-progress, except on tabs named "…DATES" where they mean done.
Tabs it cannot read are listed on the Data Sources tab.

## Test
`node tests/parser.test.js`
