const fs = require('fs');
const path = require('path');

const defaultMaleSvg = `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="100" fill="#1E293B"/>
  <circle cx="100" cy="80" r="35" fill="#3B82F6"/>
  <path d="M40 170 C40 125, 70 120, 100 120 C130 120, 160 125, 160 170 Z" fill="#2563EB"/>
  <!-- Glasses -->
  <circle cx="88" cy="78" r="10" stroke="#FFFFFF" stroke-width="3" fill="none"/>
  <circle cx="112" cy="78" r="10" stroke="#FFFFFF" stroke-width="3" fill="none"/>
  <line x1="98" y1="78" x2="102" y2="78" stroke="#FFFFFF" stroke-width="3"/>
</svg>`;

const defaultFemaleSvg = `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="100" fill="#1E293B"/>
  <!-- Hair -->
  <circle cx="100" cy="85" r="42" fill="#EC4899"/>
  <circle cx="100" cy="82" r="32" fill="#F472B6"/>
  <path d="M40 170 C40 125, 70 120, 100 120 C130 120, 160 125, 160 170 Z" fill="#DB2777"/>
  <!-- Eyes -->
  <ellipse cx="88" cy="82" rx="4" ry="6" fill="#FFFFFF"/>
  <ellipse cx="112" cy="82" rx="4" ry="6" fill="#FFFFFF"/>
</svg>`;

const defaultCatSvg = `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="100" fill="#0F172A"/>
  <!-- Ears -->
  <polygon points="60,60 75,25 95,55" fill="#F59E0B"/>
  <polygon points="140,60 125,25 105,55" fill="#F59E0B"/>
  <!-- Face -->
  <circle cx="100" cy="95" r="45" fill="#FCD34D"/>
  <ellipse cx="85" cy="90" rx="6" ry="8" fill="#1E293B"/>
  <ellipse cx="115" cy="90" rx="6" ry="8" fill="#1E293B"/>
  <polygon points="100,102 95,97 105,97" fill="#EF4444"/>
  <path d="M92 110 Q100 118 108 110" stroke="#1E293B" stroke-width="3" fill="none"/>
</svg>`;

const defaultAvatars = [
  { name: 'avatar-default-male.svg', content: defaultMaleSvg },
  { name: 'avatar-default-female.svg', content: defaultFemaleSvg },
  { name: 'avatar-default-cat.svg', content: defaultCatSvg },
];

['frontend/public/avatars', 'frontend-next/public/avatars'].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  defaultAvatars.forEach(a => {
    fs.writeFileSync(path.join(dir, a.name), a.content, 'utf8');
    console.log(`Saved ${a.name} to ${dir}`);
  });
});
