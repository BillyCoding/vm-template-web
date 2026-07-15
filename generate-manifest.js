/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const pkg = require('./package.json');

const manifestData = {
  // Informações de Versão
  version: pkg.version,
  name: pkg.displayName,
  description: 'Otimize o fluxo da cozinha ao salão com uma gestão operacional de alta precisão.',
  icon: '/{{PROJECT_NAME}}.png',
  primary: '#F97316',
  displayPermission: 0,

  // Informações de Build
  buildTime: new Date().toISOString(),
  timestamp: Date.now(),

  // Funcionalidades para o hub
  features: ['logtail', 'config'],
};

const outputPath = path.join(__dirname, 'public', 'manifest.json');

try {
  fs.writeFileSync(outputPath, JSON.stringify(manifestData, null, 2));
  console.log(`✅ manifest.json gerado com sucesso.`);
} catch (err) {
  console.error('❌ Erro ao gerar manifest.json:', err);
  process.exit(1);
}
