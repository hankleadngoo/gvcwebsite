const sharp = require('sharp');
async function run() {
  try {
    const img = sharp('public/golden_masks.png');
    await img.clone().extract({ left: 100, top: 180, width: 280, height: 180 }).toFile('public/m1.png');
    await img.clone().extract({ left: 470, top: 130, width: 350, height: 250 }).toFile('public/m2.png');
    await img.clone().extract({ left: 90, top: 430, width: 360, height: 260 }).toFile('public/m3.png');
    console.log('Extraction done.');
  } catch(e) { console.error(e); }
}
run();
