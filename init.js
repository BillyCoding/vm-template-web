import fs from 'fs';
import path from 'path';

// O create-next-app já atualiza o package.json, então lemos o nome correto de lá
const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
// Pega o nome da pasta onde o projeto está sendo criado
const projectName = path.basename(process.cwd());

// Lista de arquivos onde você deseja fazer a substituição
const filesToUpdate = [
  './docker-compose.yml',
  './docker-manage.sh',
  './Dockerfile',
  './generate-manifest.js',
  './next.config.ts',
  './README.md',
  './public/scripts/vmix-config-loader.js',
];

filesToUpdate.forEach((filePath) => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    // Substitui todas as ocorrências de {{PROJECT_NAME}} pelo nome real
    content = content.replace(/\{\{PROJECT_NAME\}\}/g, projectName);
    fs.writeFileSync(filePath, content, 'utf8');
  }
});

// Remove o próprio script de inicialização para não poluir o projeto final
fs.unlinkSync(import.meta.filename || './init.js');

// Remove o script "init" do package.json para limpar tudo
pkg.scripts.init = undefined;
fs.writeFileSync('./package.json', JSON.stringify(pkg, null, 2), 'utf8');

console.log(`✨ Projeto personalizado com o nome: ${projectName}!`);
