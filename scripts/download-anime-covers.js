const fs = require('fs');
const path = require('path');

const covers = [
  {
    name: 'dragon-ball-1.png',
    url: 'https://upload.wikimedia.org/wikipedia/en/c/c9/DB_Tank%C5%8Dbon.png'
  },
  {
    name: 'one-piece-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/a/a3/One_Piece%2C_Volume_1.jpg'
  },
  {
    name: 'conan-1.png',
    url: 'https://upload.wikimedia.org/wikipedia/en/b/bf/Case_Closed_Volume_01.png'
  },
  {
    name: 'doraemon-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/c/c8/Doraemon_volume_1_cover.jpg'
  },
  {
    name: 'naruto-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/9/94/NarutoCoverTankobon1.jpg'
  },
  {
    name: 'demon-slayer-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/0/09/Demon_Slayer_-_Kimetsu_no_Yaiba%2C_volume_1.jpg'
  },
  {
    name: 'attack-on-titan-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg'
  },
  {
    name: 'death-note-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/6/6f/Death_Note_Vol_1.jpg'
  },
  {
    name: 'spy-family-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/5/51/Spy_Family_vol_1.jpg'
  },
  {
    name: 'jujutsu-kaisen-1.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/en/4/46/Jujutsu_kaisen.jpg'
  }
];

const targetDirs = [
  path.resolve(__dirname, '../frontend/public/covers'),
  path.resolve(__dirname, '../frontend-next/public/covers')
];

for (const dir of targetDirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log('Created directory:', dir);
  }
}

async function run() {
  console.log('Starting downloading real anime manga cover images...');
  for (const item of covers) {
    const destCheck = path.join(targetDirs[0], item.name);
    if (fs.existsSync(destCheck) && fs.statSync(destCheck).size > 1000) {
      console.log(`Skipping already downloaded: ${item.name}`);
      continue;
    }

    try {
      console.log(`Downloading ${item.name} from ${item.url}...`);
      await new Promise(r => setTimeout(r, 1800)); // Sleep 1.8s to avoid 429
      const res = await fetch(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0'
        }
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      for (const dir of targetDirs) {
        const dest = path.join(dir, item.name);
        fs.writeFileSync(dest, buffer);
      }
      console.log(` -> Saved ${item.name} (${buffer.length} bytes) to public/covers/`);
    } catch (err) {
      console.error(`Failed to download ${item.name}:`, err.message);
    }
  }
  console.log('Finished downloading covers.');
}

run();
