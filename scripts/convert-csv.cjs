const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, '../../shark_taxonomy_en.csv');
const jsonPath = path.join(__dirname, '../src/data/species.json');

const csv = fs.readFileSync(csvPath, 'utf-8');
const lines = csv.trim().split('\n');

const species = lines.slice(1).map(line => {
  // Handle quoted fields with commas
  const values = [];
  let current = '';
  let inQuotes = false;

  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current.trim());

  return {
    id: parseInt(values[0]) || 0,
    order: values[1] || '',
    family: values[2] || '',
    genus: values[3] || '',
    species: values[4] || '',
    common_name: values[5] || '',
    discovery_year: values[6] || null,
    discoverer: values[7] || null
  };
}).filter(s => s.id > 0 && s.common_name);

fs.writeFileSync(jsonPath, JSON.stringify(species, null, 2));

console.log(`Converted ${species.length} species to JSON`);
console.log(`Output: ${jsonPath}`);
