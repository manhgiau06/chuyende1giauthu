const fs = require('fs');
const path = require('path');

// 1. Golden Dragon Frame (SVG)
const goldenDragonSvg = `<svg viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF3B0" />
      <stop offset="25%" stop-color="#FFD700" />
      <stop offset="50%" stop-color="#D4AF37" />
      <stop offset="75%" stop-color="#FF8C00" />
      <stop offset="100%" stop-color="#FFE066" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <!-- Outer Dragon Aura Ring -->
  <circle cx="250" cy="250" r="230" stroke="url(#goldGrad)" stroke-width="8" stroke-dasharray="16 12" filter="url(#glow)" />
  <circle cx="250" cy="250" r="215" stroke="#FFD700" stroke-width="4" opacity="0.8" />
  <circle cx="250" cy="250" r="195" stroke="url(#goldGrad)" stroke-width="5" />
  <!-- Dragon Scales Ornaments -->
  <g filter="url(#glow)">
    <!-- Top Crown Dragon Pearl -->
    <circle cx="250" cy="28" r="22" fill="url(#goldGrad)" />
    <circle cx="250" cy="28" r="14" fill="#FFFFFF" opacity="0.7" />
    <path d="M220 38 Q250 65 280 38" stroke="url(#goldGrad)" stroke-width="6" fill="none" />
    <!-- Bottom Pedestal Wings -->
    <path d="M160 450 Q250 490 340 450 Q250 430 160 450Z" fill="url(#goldGrad)" />
    <!-- Left & Right Claws -->
    <path d="M30 230 Q60 250 30 270 Q80 250 30 230Z" fill="url(#goldGrad)" />
    <path d="M470 230 Q440 250 470 270 Q420 250 470 230Z" fill="url(#goldGrad)" />
    <!-- 4 corner flare stars -->
    <polygon points="90,80 96,96 112,102 96,108 90,124 84,108 68,102 84,96" fill="#FFF3B0" />
    <polygon points="410,80 416,96 432,102 416,108 410,124 404,108 388,102 404,96" fill="#FFF3B0" />
    <polygon points="90,380 96,396 112,402 96,408 90,424 84,408 68,402 84,396" fill="#FFF3B0" />
    <polygon points="410,380 416,396 432,402 416,408 410,424 404,408 388,402 404,396" fill="#FFF3B0" />
  </g>
</svg>`;

// 2. Flame Aura Frame (SVG)
const flameAuraSvg = `<svg viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fireGrad" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#FF1E00" />
      <stop offset="50%" stop-color="#FF5400" />
      <stop offset="85%" stop-color="#FFB703" />
      <stop offset="100%" stop-color="#FFFF3F" />
    </linearGradient>
    <filter id="fireGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <!-- Flame Ring Body -->
  <circle cx="250" cy="250" r="210" stroke="url(#fireGrad)" stroke-width="12" filter="url(#fireGlow)" />
  <circle cx="250" cy="250" r="195" stroke="#FFFF3F" stroke-width="4" opacity="0.9" />
  <!-- Flame Tongues around circle -->
  <g fill="url(#fireGrad)" filter="url(#fireGlow)">
    <!-- Top Flame -->
    <path d="M250 15 Q265 80 280 100 Q250 90 235 110 Q230 60 250 15Z" />
    <path d="M220 40 Q235 90 240 120 Q225 105 210 120 Q205 70 220 40Z" opacity="0.9" />
    <path d="M280 40 Q265 90 260 120 Q275 105 290 120 Q295 70 280 40Z" opacity="0.9" />
    <!-- Bottom Flame Crest -->
    <path d="M250 485 Q235 420 220 400 Q250 410 265 390 Q270 440 250 485Z" />
    <!-- Right Flame Crest -->
    <path d="M485 250 Q420 235 400 220 Q410 250 390 265 Q440 270 485 250Z" />
    <!-- Left Flame Crest -->
    <path d="M15 250 Q80 265 100 280 Q90 250 110 235 Q60 230 15 250Z" />
    <!-- Additional fire embers -->
    <circle cx="160" cy="60" r="6" fill="#FFFF3F" />
    <circle cx="340" cy="60" r="6" fill="#FFFF3F" />
    <circle cx="430" cy="160" r="7" fill="#FFB703" />
    <circle cx="70" cy="160" r="7" fill="#FFB703" />
    <circle cx="430" cy="340" r="7" fill="#FF5400" />
    <circle cx="70" cy="340" r="7" fill="#FF5400" />
  </g>
</svg>`;

// 3. Celestial Magic Frame (SVG)
const celestialSvg = `<svg viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="magicGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A855F7" />
      <stop offset="50%" stop-color="#3B82F6" />
      <stop offset="100%" stop-color="#06B6D4" />
    </linearGradient>
    <filter id="magicGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <!-- Concentric Rune Circles -->
  <circle cx="250" cy="250" r="230" stroke="url(#magicGrad)" stroke-width="4" stroke-dasharray="10 8" filter="url(#magicGlow)" />
  <circle cx="250" cy="250" r="215" stroke="#38BDF8" stroke-width="6" />
  <circle cx="250" cy="250" r="195" stroke="url(#magicGrad)" stroke-width="3" stroke-dasharray="24 6" />
  <!-- 8-point Magic Star Structure -->
  <polygon points="250,20 270,190 440,190 300,280 350,450 250,340 150,450 200,280 60,190 230,190" stroke="url(#magicGrad)" stroke-width="3" fill="none" opacity="0.6" filter="url(#magicGlow)" />
  <!-- Corner Magic Runes -->
  <g fill="url(#magicGrad)" filter="url(#magicGlow)">
    <circle cx="250" cy="25" r="12" fill="#38BDF8" />
    <circle cx="250" cy="475" r="12" fill="#A855F7" />
    <circle cx="25" cy="250" r="12" fill="#06B6D4" />
    <circle cx="475" cy="250" r="12" fill="#3B82F6" />
  </g>
</svg>`;

// 4. Sakura Blossom Frame (SVG)
const sakuraSvg = `<svg viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sakuraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F472B6" />
      <stop offset="50%" stop-color="#FDA4AF" />
      <stop offset="100%" stop-color="#FB7185" />
    </linearGradient>
    <filter id="sakuraGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <!-- Vine branches forming circle -->
  <circle cx="250" cy="250" r="215" stroke="url(#sakuraGrad)" stroke-width="8" filter="url(#sakuraGlow)" />
  <circle cx="250" cy="250" r="198" stroke="#FFE4E6" stroke-width="3" opacity="0.8" />
  <!-- Sakura Petals & Flowers Clusters -->
  <g fill="url(#sakuraGrad)" filter="url(#sakuraGlow)">
    <!-- Top-left Cluster -->
    <circle cx="100" cy="90" r="18" fill="#F43F5E" />
    <circle cx="120" cy="80" r="14" fill="#FDA4AF" />
    <circle cx="85" cy="110" r="14" fill="#FDA4AF" />
    <circle cx="100" cy="90" r="6" fill="#FFF1F2" />
    <!-- Bottom-right Cluster -->
    <circle cx="400" cy="410" r="18" fill="#F43F5E" />
    <circle cx="380" cy="420" r="14" fill="#FDA4AF" />
    <circle cx="415" cy="390" r="14" fill="#FDA4AF" />
    <circle cx="400" cy="410" r="6" fill="#FFF1F2" />
    <!-- Floating Petals -->
    <ellipse cx="250" cy="30" rx="10" ry="16" transform="rotate(30 250 30)" fill="#FDA4AF" />
    <ellipse cx="460" cy="210" rx="9" ry="15" transform="rotate(-20 460 210)" fill="#FDA4AF" />
    <ellipse cx="40" cy="290" rx="9" ry="15" transform="rotate(45 40 290)" fill="#FDA4AF" />
    <ellipse cx="280" cy="470" rx="10" ry="16" transform="rotate(-40 280 470)" fill="#FDA4AF" />
  </g>
</svg>`;

const frames = [
  { name: 'frame-golden-dragon.svg', content: goldenDragonSvg },
  { name: 'frame-flame-aura.svg', content: flameAuraSvg },
  { name: 'frame-celestial.svg', content: celestialSvg },
  { name: 'frame-sakura.svg', content: sakuraSvg },
];

['frontend/public/frames', 'frontend-next/public/frames'].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  frames.forEach(f => {
    fs.writeFileSync(path.join(dir, f.name), f.content, 'utf8');
    console.log(`Saved ${f.name} to ${dir}`);
  });
});
