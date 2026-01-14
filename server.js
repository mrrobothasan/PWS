import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const CSV_FILE_PATH = path.join(__dirname, 'resultaten.csv');

// Functie om CSV waarde te escapen (handelt komma's en quotes af)
function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const stringValue = String(value);
  // Als de waarde een komma, nieuwe regel of dubbele quote bevat, wrap in quotes en escape quotes
  if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

// Functie om CSV regel te maken van een array
function createCsvRow(values) {
  return values.map(escapeCsvValue).join(',');
}

// Functie om CSV bestand te lezen
function readCsvFile() {
  if (!fs.existsSync(CSV_FILE_PATH)) {
    // Maak nieuw CSV bestand met headers
    const headers = [
      'Datum', 'Naam', 'Leeftijd', 'Geslacht', 'Conditie', 'Volgorde', 
      'Fase 1 Type', 'Fase 1 Score', 'Fase 1 Totaal', 'Fase 1 Percentage',
      'Fase 2 Type', 'Fase 2 Score', 'Fase 2 Totaal', 'Fase 2 Percentage',
      'Totaal Score', 'Totaal Items', 'Totaal Percentage', 'Antwoorden Fase 1', 'Antwoorden Fase 2'
    ];
    const headerRow = createCsvRow(headers);
    fs.writeFileSync(CSV_FILE_PATH, headerRow + '\n', 'utf8');
    return [];
  }
  
  // Lees bestaand CSV bestand
  const content = fs.readFileSync(CSV_FILE_PATH, 'utf8');
  const lines = content.trim().split('\n');
  
  if (lines.length <= 1) {
    return []; // Alleen headers, geen data
  }
  
  // Skip header regel en return aantal data regels
  return lines.slice(1);
}

// API endpoint om resultaten op te slaan
app.post('/api/save-result', (req, res) => {
  try {
    const data = req.body;
    
    // Lees bestaande CSV data (of maak nieuw bestand aan met headers)
    const existingRows = readCsvFile();
    
    // Maak nieuwe rij met resultaten
    const newRow = createCsvRow([
      data.datum,
      data.naam,
      data.leeftijd,
      data.geslacht,
      data.conditie,
      data.volgorde,
      data.fase1Type,
      data.fase1Score,
      data.fase1Totaal,
      data.fase1Percentage,
      data.fase2Type,
      data.fase2Score,
      data.fase2Totaal,
      data.fase2Percentage,
      data.totaalScore,
      data.totaalItems,
      data.totaalPercentage,
      data.antwoordenFase1,
      data.antwoordenFase2
    ]);
    
    // Voeg nieuwe rij toe aan bestaande data
    const allRows = [...existingRows, newRow];
    
    // Lees headers (eerste regel van bestand)
    const headerContent = fs.existsSync(CSV_FILE_PATH) 
      ? fs.readFileSync(CSV_FILE_PATH, 'utf8').split('\n')[0]
      : createCsvRow([
          'Datum', 'Naam', 'Leeftijd', 'Geslacht', 'Conditie', 'Volgorde', 
          'Fase 1 Type', 'Fase 1 Score', 'Fase 1 Totaal', 'Fase 1 Percentage',
          'Fase 2 Type', 'Fase 2 Score', 'Fase 2 Totaal', 'Fase 2 Percentage',
          'Totaal Score', 'Totaal Items', 'Totaal Percentage', 'Antwoorden Fase 1', 'Antwoorden Fase 2'
        ]);
    
    // Schrijf alles terug naar CSV (headers + alle rijen)
    const csvContent = headerContent + '\n' + allRows.join('\n') + '\n';
    fs.writeFileSync(CSV_FILE_PATH, csvContent, 'utf8');
    
    const totalRows = allRows.length;
    console.log(`Nieuwe resultaat toegevoegd voor: ${data.naam} (${totalRows} totaal resultaten)`);
    res.json({ success: true, message: 'Resultaat opgeslagen in CSV', totalRows: totalRows });
  } catch (error) {
    console.error('Fout bij opslaan:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server draait op http://localhost:${PORT}`);
  console.log(`CSV bestand wordt opgeslagen in: ${CSV_FILE_PATH}`);
});
