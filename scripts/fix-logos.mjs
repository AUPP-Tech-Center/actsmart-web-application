import fs from "fs";
import sharp from "sharp";

async function processLogos() {
  const svgText = fs.readFileSync("ACTSmart Y2 - Branding Guideline/8.svg", "utf8");

  // In 8.svg, we have:
  // CBRD Fund mask width=1167, height=423
  // MPTC mask width=359, height=359
  // Smart 5G mask width=886 / 1000

  // Regex to extract all images with width & base64
  const matches = [...svgText.matchAll(/<image[^>]*width="(\d+)"[^>]*xlink:href="data:image\/png;base64,([^"]+)"/g)];
  console.log(`Found ${matches.length} images in 8.svg`);

  // Group by width:
  // For width 1167: mask (grayscale) is matches[2], color is matches[7]
  // For width 359: mask (grayscale) is matches[3], color is matches[8]
  // For width 1000/886: Smart logo is matches[6]

  // 1. Process CBRD Fund (width 1167)
  const cbrdMaskBuf = Buffer.from(matches[2][2], "base64");
  const cbrdColorBuf = Buffer.from(matches[7][2], "base64");

  // Get raw alpha from mask
  const cbrdMask = await sharp(cbrdMaskBuf).toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
  const cbrdColor = await sharp(cbrdColorBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  // Apply alpha
  const cbrdPixels = cbrdColor.data;
  const cbrdAlpha = cbrdMask.data;
  for (let i = 0; i < cbrdAlpha.length; i++) {
    cbrdPixels[i * 4 + 3] = cbrdAlpha[i];
  }

  await sharp(cbrdPixels, {
    raw: {
      width: cbrdColor.info.width,
      height: cbrdColor.info.height,
      channels: 4,
    },
  })
    .png()
    .toFile("public/assets/logo/cbrd-logo.png");
  console.log("Exported transparent public/assets/logo/cbrd-logo.png");

  // 2. Process MPTC (width 359)
  const mptcMaskBuf = Buffer.from(matches[3][2], "base64");
  const mptcColorBuf = Buffer.from(matches[8][2], "base64");

  const mptcMask = await sharp(mptcMaskBuf).toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
  const mptcColor = await sharp(mptcColorBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const mptcPixels = mptcColor.data;
  const mptcAlpha = mptcMask.data;
  for (let i = 0; i < mptcAlpha.length; i++) {
    mptcPixels[i * 4 + 3] = mptcAlpha[i];
  }

  await sharp(mptcPixels, {
    raw: {
      width: mptcColor.info.width,
      height: mptcColor.info.height,
      channels: 4,
    },
  })
    .png()
    .toFile("public/assets/logo/mptc-logo.png");
  console.log("Exported transparent public/assets/logo/mptc-logo.png");

  // 3. Process Smart 5G logo (width 886)
  if (matches[6]) {
    const smartBuf = Buffer.from(matches[6][2], "base64");
    await sharp(smartBuf).png().toFile("public/assets/logo/smart-logo.png");
    console.log("Exported public/assets/logo/smart-logo.png");
  }
}

processLogos().catch(console.error);
