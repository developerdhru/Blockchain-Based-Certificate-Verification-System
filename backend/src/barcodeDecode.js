const sharp = require("sharp");
const {
  MultiFormatReader,
  BarcodeFormat,
  DecodeHintType,
  RGBLuminanceSource,
  BinaryBitmap,
  HybridBinarizer
} = require("@zxing/library");

async function decodeBarcodeFromImage(filePath) {
  const reader = new MultiFormatReader();
  const hints = new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
  hints.set(DecodeHintType.TRY_HARDER, true);
  reader.setHints(hints);

  async function tryDecode(pipeline) {
    const { data, info } = await pipeline
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const luminanceSource = new RGBLuminanceSource(data, info.width, info.height);
    const binaryBitmap = new BinaryBitmap(new HybridBinarizer(luminanceSource));
    const result = reader.decode(binaryBitmap);
    return result.getText();
  }

  const metadata = await sharp(filePath).metadata();
  const width = metadata.width || 1920;
  const height = metadata.height || 1080;
  const baseWidth = 1000;
  const baseHeight = 700;
  const scale = Math.min(width / baseWidth, height / baseHeight);
  const qrSize = Math.round(120 * scale);
  const qrX = Math.max(0, Math.round(width - 180 * scale));
  const qrY = Math.max(0, Math.round(height - 200 * scale));

  try {
    return await tryDecode(
      sharp(filePath)
        .extract({ left: qrX, top: qrY, width: qrSize, height: qrSize })
        .resize({ width: 600, withoutEnlargement: false })
    );
  } catch (error) {
    // continue to full image attempt
  }

  try {
    return await tryDecode(
      sharp(filePath).resize({ width: 1600, withoutEnlargement: true })
    );
  } catch (error) {
    // continue to threshold attempt
  }

  try {
    return await tryDecode(
      sharp(filePath)
        .extract({ left: qrX, top: qrY, width: qrSize, height: qrSize })
        .resize({ width: 800, withoutEnlargement: false })
        .grayscale()
        .threshold(160)
    );
  } catch (error) {
    throw new Error("Unable to decode barcode. Try uploading the original generated certificate image or re-issuing a new certificate.");
  }
}

module.exports = {
  decodeBarcodeFromImage
};
