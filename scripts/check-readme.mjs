import fs from 'node:fs';
import path from 'node:path';

const README_PATH = path.resolve(process.cwd(), 'README.md');
const STRICT_SCOPE = process.argv.includes('--strict-scope');

const REQUIRED_SECTIONS = [
  '# TicketFlow',
  '## 🚀 Stack Técnica',
  '## 🛠️ Como Rodar',
  '## 🔌 API Endpoints',
  '## 📸 Screenshots',
  '## 🧠 Decisões Técnicas',
  '## 🔍 Rastreabilidade',
  '## 🔮 Próximos Passos'
];

const FORBIDDEN_CLAIMS = [
  'Autenticação',
  'Login',
  'Paginação',
  'Busca textual',
  'Dashboard',
  'Notificações',
  'Anexos',
  'SQLModel'
];

function checkReadme() {
  if (!fs.existsSync(README_PATH)) {
    console.error('❌ README.md not found at root.');
    process.exit(1);
  }

  const content = fs.readFileSync(README_PATH, 'utf8');
  let errors = [];

  // Check required sections
  for (const section of REQUIRED_SECTIONS) {
    if (!content.includes(section)) {
      errors.push(`Missing required section: "${section}"`);
    }
  }

  // Check for screenshots
  const screenshotRegex = /!\[.*\]\(.*\.(png|jpg|jpeg|gif|svg)\)/g;
  const screenshots = content.match(screenshotRegex);
  if (!screenshots || screenshots.length < 2) {
    errors.push('README must include at least 2 screenshots.');
  }

  // Strict scope check
  if (STRICT_SCOPE) {
    // We only want to fail if these are claimed as IMPLEMENTED.
    // The "Próximos Passos" section is allowed to mention them as OUT of scope.
    const sections = content.split(/^## /m);
    const implementedSections = sections.filter(s => !s.includes('Próximos Passos'));
    
    for (const claim of FORBIDDEN_CLAIMS) {
      for (const sectionContent of implementedSections) {
        if (sectionContent.includes(claim)) {
          errors.push(`Forbidden out-of-scope claim found in implemented sections: "${claim}"`);
        }
      }
    }
  }

  // Check for referenced setup files (e.g., .env.example)
  const setupFileRegex = /`([^`]+\.(example|txt|md|py|js|mjs|ts|tsx))`|cp\s+([^\s]+)\s+/g;
  let match;
  while ((match = setupFileRegex.exec(content)) !== null) {
    const filePath = match[1] || match[3];
    if (filePath && !filePath.startsWith('http') && !filePath.includes('/') && !filePath.includes('\\')) {
      // This is a simple filename check for files mentioned in setup steps
      // We'll check if they exist in common locations
      const possiblePaths = [
        path.resolve(process.cwd(), filePath),
        path.resolve(process.cwd(), 'ticketflow-frontend', filePath),
        path.resolve(process.cwd(), 'ticketflow-backend', filePath)
      ];
      if (!possiblePaths.some(p => fs.existsSync(p))) {
        // Only warn for .env.example as it's a common blocker
        if (filePath === '.env.example') {
          errors.push(`Referenced setup file "${filePath}" not found in root, frontend, or backend.`);
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error('❌ README validation failed:');
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  console.log('✅ README validation passed!');
}

checkReadme();
