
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

const CSV_HEADERS = [
  'Datum', 'Naam', 'Leeftijd', 'Geslacht', 'Conditie', 'Volgorde',
  'Fase 1 Type', 'Fase 1 Score', 'Fase 1 Totaal', 'Fase 1 Percentage',
  'Fase 2 Type', 'Fase 2 Score', 'Fase 2 Totaal', 'Fase 2 Percentage',
  'Totaal Score', 'Totaal Items', 'Totaal Percentage', 'Antwoorden Fase 1', 'Antwoorden Fase 2'
];

function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const stringValue = String(value);
  if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

function createCsvRow(values) {
  return values.map(escapeCsvValue).join(',');
}

function initializeCsvFile() {
  if (!fs.existsSync(CSV_FILE_PATH)) {
    const headerRow = createCsvRow(CSV_HEADERS);
    fs.writeFileSync(CSV_FILE_PATH, headerRow + '\n', 'utf8');
    console.log('CSV file created with headers.');
  }
}

app.post('/api/save-result', (req, res) => {
  try {
    const data = req.body;

    const newRowData = CSV_HEADERS.map(header => data[header.toLowerCase().replace(/\s/g, '')] || data[header.split(' ')[0].toLowerCase() + header.split(' ')[1]] || data[header.split(' ')[0].toLowerCase()]);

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

    fs.appendFileSync(CSV_FILE_PATH, newRow + '\n', 'utf8');

    console.log(`New result added for: ${data.naam}`);
    res.json({ success: true, message: 'Result saved to CSV' });
  } catch (error) {
    console.error('Error saving result:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  initializeCsvFile();
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`CSV file is being saved at: ${CSV_FILE_PATH}`);
});
