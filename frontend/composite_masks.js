const sharp = require('sharp');
async function run() {
  try {
    await sharp({
      create: {
        width: 600,
        height: 1200,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
    .composite([
      { input: 'public/m2.png', top: 50, left: 100 },
      { input: 'public/m3.png', top: 350, left: 50 },
      { input: 'public/m1.png', top: 700, left: 120 }
    ])
    .toFile('public/mask_group_golden.png');
    console.log('Composite done.');
  } catch(e) { console.error(e); }
}
run();
