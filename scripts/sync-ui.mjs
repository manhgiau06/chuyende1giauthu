import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcComponentsDir = path.join(rootDir, 'frontend', 'src', 'components');
const destComponentsDir = path.join(rootDir, 'frontend-next', 'src', 'components');
const srcAppFile = path.join(rootDir, 'frontend', 'src', 'App.jsx');
const destLibraryAppFile = path.join(destComponentsDir, 'LibraryApp.jsx');

function ensureUseClient(code) {
  const normalized = code.replace(/^\uFEFF/, '');
  if (normalized.trimStart().startsWith("'use client'") || normalized.trimStart().startsWith('"use client"')) {
    return normalized;
  }
  return `'use client';\n${normalized}`;
}

async function main() {
  const files = await fs.readdir(srcComponentsDir);
  let syncedCount = 0;

  for (const file of files) {
    if (!file.endsWith('.jsx') && !file.endsWith('.js')) continue;
    const srcPath = path.join(srcComponentsDir, file);
    const destPath = path.join(destComponentsDir, file);
    const content = await fs.readFile(srcPath, 'utf8');
    await fs.writeFile(destPath, ensureUseClient(content), 'utf8');
    syncedCount++;
  }

  // Prune stale component files in frontend-next that no longer exist in frontend
  const srcSet = new Set(files);
  const destFiles = await fs.readdir(destComponentsDir);
  for (const dFile of destFiles) {
    if (dFile === 'LibraryApp.jsx') continue;
    if ((dFile.endsWith('.jsx') || dFile.endsWith('.js')) && !srcSet.has(dFile)) {
      await fs.unlink(path.join(destComponentsDir, dFile));
    }
  }

  // Sync App.jsx -> LibraryApp.jsx (adjusting relative paths from ./components/X to ./X and ./api to ../api)
  const appContent = await fs.readFile(srcAppFile, 'utf8');
  const libraryAppContent = appContent
    .replace(/from\s+['"]\.\/api['"]/g, "from '../api'")
    .replace(/from\s+['"]\.\/components\//g, "from './")
    .replace(/import\(\s*['"]\.\/components\//g, "import('./");

  await fs.writeFile(destLibraryAppFile, ensureUseClient(libraryAppContent), 'utf8');

  // Sync utils directory
  const srcUtilsDir = path.join(rootDir, 'frontend', 'src', 'utils');
  const destUtilsDir = path.join(rootDir, 'frontend-next', 'src', 'utils');
  try {
    await fs.mkdir(destUtilsDir, { recursive: true });
    const utilFiles = await fs.readdir(srcUtilsDir);
    for (const uFile of utilFiles) {
      const uContent = await fs.readFile(path.join(srcUtilsDir, uFile), 'utf8');
      await fs.writeFile(path.join(destUtilsDir, uFile), uContent, 'utf8');
    }
  } catch (e) {
    console.warn('Utils sync skipped:', e.message);
  }

  // Sync index.css -> globals.css so Light & Dark themes stay 100% identical
  try {
    const srcCss = path.join(rootDir, 'frontend', 'src', 'index.css');
    const destCss = path.join(rootDir, 'frontend-next', 'src', 'app', 'globals.css');
    const cssContent = await fs.readFile(srcCss, 'utf8');
    await fs.writeFile(destCss, cssContent, 'utf8');
  } catch (e) {
    console.warn('CSS sync skipped:', e.message);
  }

  console.log(`✅ Đã đồng bộ ${syncedCount} components + LibraryApp.jsx + utils + CSS từ frontend -> frontend-next (UTF-8 chuẩn).`);
}

main().catch((err) => {
  console.error('Lỗi đồng bộ UI:', err);
  process.exit(1);
});
