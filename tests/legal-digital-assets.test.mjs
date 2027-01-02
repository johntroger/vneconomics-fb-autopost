import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dataFilePath = path.resolve(process.cwd(), 'src/features/legal/digitalAssetLegalData.ts');
const pageFilePath = path.resolve(process.cwd(), 'src/features/legal/VietnamDigitalAssetLegalPage.tsx');
const appFilePath = path.resolve(process.cwd(), 'src/App.tsx');

test('Vietnam Digital Asset Legal Hub files exist and export core datasets', () => {
  assert.equal(fs.existsSync(dataFilePath), true, 'digitalAssetLegalData.ts must exist');
  assert.equal(fs.existsSync(pageFilePath), true, 'VietnamDigitalAssetLegalPage.tsx must exist');

  const dataSrc = fs.readFileSync(dataFilePath, 'utf8');
  // Verify core Vietnamese legal documents are present
  const requiredDocs = [
    '71/2025/QH15',
    '05/2025/NQ-CP',
    '32/2026/TT-BTC',
    '15/2026/TT-BTC',
    '284/2026/NĐ-CP',
    '353/2025/NĐ-CP',
    '222/2025/QH15',
    '94/2025/NĐ-CP',
    '52/2024/NĐ-CP',
    '14/2022/QH15',
  ];
  for (const code of requiredDocs) {
    assert.ok(dataSrc.includes(code), `Missing legal document reference: ${code}`);
  }
});

test('App.tsx registers /phap-ly-tai-san-so/* route', () => {
  const appSrc = fs.readFileSync(appFilePath, 'utf8');
  assert.ok(
    appSrc.includes('path="/phap-ly-tai-san-so/*"'),
    'App.tsx must register /phap-ly-tai-san-so/* route',
  );
});
