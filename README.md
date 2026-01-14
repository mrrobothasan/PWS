# Geheugentest App

Een wetenschappelijk verantwoorde visuele geheugentest applicatie.

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start server en frontend:
   ```bash
   npm run dev:all
   ```

   Of start apart:
   ```bash
   # Terminal 1: Start server
   npm run server
   
   # Terminal 2: Start frontend
   npm run dev
   ```

3. Open in browser:
   - Frontend: http://localhost:3000
   - Server API: http://localhost:3001

## Features

- Visuele geheugentest met twee fasen
- Automatische opslag van resultaten in CSV bestand (`resultaten.csv`)
- Geen pop-ups of downloads - alles gebeurt automatisch op de achtergrond
- Resultaten worden toegevoegd aan bestaand CSV bestand

## Project Structure

- `App.tsx` - Hoofdapplicatie component
- `server.js` - Express server voor CSV opslag
- `components/` - React componenten (Timer, StimulusGrid)
- `services/` - Audio service
- `resultaten.csv` - Opgeslagen testresultaten (wordt automatisch aangemaakt)
