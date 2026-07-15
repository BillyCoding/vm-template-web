import fs from 'fs';
import path from 'path';

// Captura o nome correto da pasta do novo projeto
const projectName = path.basename(process.cwd());

// 1. Lista de arquivos de texto para fazer a substituição do placeholder {{PROJECT_NAME}}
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
    content = content.replace(/\{\{PROJECT_NAME\}\}/g, projectName);
    fs.writeFileSync(filePath, content, 'utf8');
  }
});

// 2. Atualiza e limpa o package.json de forma segura
if (fs.existsSync('./package.json')) {
  const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));

  // Força o nome do pacote a ser o nome correto do novo projeto
  pkg.name = projectName;

  // Remove o script postinstall para não rodar novamente no futuro
  if (pkg.scripts) {
    delete pkg.scripts.postinstall;
  }

  fs.writeFileSync('./package.json', JSON.stringify(pkg, null, 2), 'utf8');
}

// 3. Remove o próprio script init.js para não deixar rastros no projeto final
try {
  fs.unlinkSync(import.meta.filename || './init.js');
} catch (error) {
  // Ignora se não conseguir deletar o próprio arquivo em sistemas específicos
}

console.log(`\n✨ Projeto personalizado com o nome: ${projectName}!\n`);
