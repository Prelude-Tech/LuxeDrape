'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const express = require('express');
const multer = require('multer');
const { getUploadsDir } = require('../utils/uploadsPath');

/**
 * Generates an RGB PNG full-body garment mask (0 = keep face/head/feet, 255 = drape saree)
 * so VTON models drape the full saree from shoulders to ankles instead of upper-body only.
 */
function createFullBodySareeMaskPng(width = 768, height = 1024) {
  const rowSize = 1 + width * 4;
  const raw = Buffer.alloc(rowSize * height);

  const yTop = Math.floor(height * 0.20);
  const yBot = Math.floor(height * 0.94);
  const xLeft = Math.floor(width * 0.14);
  const xRight = Math.floor(width * 0.86);

  for (let y = 0; y < height; y++) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0; // PNG filter type 0
    const inY = y >= yTop && y <= yBot;
    for (let x = 0; x < width; x++) {
      const val = inY && x >= xLeft && x <= xRight ? 255 : 0;
      const idx = rowStart + 1 + x * 4;
      raw[idx] = val;
      raw[idx + 1] = val;
      raw[idx + 2] = val;
      raw[idx + 3] = val; // RGBA alpha matches mask so both alpha & luminance extractors work
    }
  }

  const crcTable = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };

  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(raw);

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const router = express.Router();

let cachedRapidClient = null;
let cachedColabClient = null;
let cachedColabUrl = '';

async function getColabClient(url) {
  if (cachedColabClient && cachedColabUrl === url) return cachedColabClient;
  const { Client } = await import('@gradio/client');
  cachedColabClient = await Client.connect(url);
  cachedColabUrl = url;
  return cachedColabClient;
}

async function getRapidClient(connectOpts) {
  if (cachedRapidClient) return cachedRapidClient;
  const { Client } = await import('@gradio/client');
  cachedRapidClient = await Client.connect(
    'aet256/Qwen-Image-Edit-Rapid-AIO-Loras-Experimental',
    connectOpts
  );
  return cachedRapidClient;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      return cb(null, true);
    }
    return cb(new Error('Only image files are allowed for Virtual Try-On.'));
  },
});

async function resolveGarmentBlob(req) {
  const sareeFile = req.files?.sareeImage?.[0];
  if (sareeFile) {
    return new Blob([sareeFile.buffer], { type: sareeFile.mimetype || 'image/jpeg' });
  }

  const rawUrl = String(req.body?.sareeUrl || '').trim();
  if (!rawUrl) return null;

  if (rawUrl.startsWith('/uploads/')) {
    const filename = path.basename(rawUrl);
    const localPath = path.join(getUploadsDir(), filename);
    if (fs.existsSync(localPath)) {
      const buf = fs.readFileSync(localPath);
      return new Blob([buf], { type: 'image/jpeg' });
    }
  }

  if (rawUrl.startsWith('/assets/')) {
    const cleanRel = rawUrl.replace(/^\/+/, '');
    const clientPublicPath = path.resolve(__dirname, '../../../client/public', cleanRel);
    if (fs.existsSync(clientPublicPath)) {
      const buf = fs.readFileSync(clientPublicPath);
      return new Blob([buf], { type: 'image/jpeg' });
    }
  }

  if (/^https?:\/\//i.test(rawUrl)) {
    const resp = await fetch(rawUrl);
    if (!resp.ok) throw new Error('Unable to fetch selected saree image URL.');
    const arr = await resp.arrayBuffer();
    return new Blob([arr], { type: resp.headers.get('content-type') || 'image/jpeg' });
  }

  return null;
}

function extractResultUrl(data) {
  if (!Array.isArray(data) || data.length === 0) return null;
  let first = data[0];
  if (Array.isArray(first) && first.length > 0) {
    first = first[0];
  }
  if (typeof first === 'string') return first;
  if (first && typeof first === 'object') {
    if (first.url) return first.url;
    if (first.path) return first.path;
    if (first.image && first.image.url) return first.image.url;
  }
  return null;
}

/**
 * POST /api/tryon
 * Multipart fields:
 * - personImage (file, required)
 * - sareeImage (file, optional if sareeUrl provided)
 * - sareeUrl (string, optional if sareeImage provided)
 */
router.post(
  '/',
  upload.fields([
    { name: 'personImage', maxCount: 1 },
    { name: 'sareeImage', maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const personFile = req.files?.personImage?.[0];
      if (!personFile) {
        return res.status(400).json({
          success: false,
          message: 'Please upload a photo of the woman to try the saree on.',
        });
      }

      const sareeBlob = await resolveGarmentBlob(req);
      if (!sareeBlob) {
        return res.status(400).json({
          success: false,
          message: 'Please select a saree from the catalog or upload a saree image.',
        });
      }

      const personBlob = new Blob([personFile.buffer], {
        type: personFile.mimetype || 'image/jpeg',
      });

      const { Client } = await import('@gradio/client');
      const connectOpts = process.env.HF_TOKEN ? { token: process.env.HF_TOKEN } : undefined;
      const errors = [];

      const sareePrompt =
        'Keep the exact face, identity, hair, skin tone, pose, hands, and background of the person in Image 1 completely unchanged. ' +
        'Replace their outfit by dressing them in a tailored, authentic Indian Nivi-draped saree crafted from the exact silk fabric, color, weave texture, and ornate zari border pattern shown in Image 2, ' +
        'featuring a matching fitted blouse, neat floor-length vertical pleats, and a gracefully draped pallu over the left shoulder with realistic fabric folds and natural lighting.';

      // 0. Priority: Custom Google Colab T4 Gradio URL (no ZeroGPU quota limits)
      const colabUrl = String(process.env.TRYON_GRADIO_URL || '').trim();
      if (colabUrl) {
        try {
          const client = await getColabClient(colabUrl);
          const result = await client.predict('/infer', {
            person_image: personBlob,
            saree_image: sareeBlob,
            prompt: sareePrompt,
          });
          const resultUrl = extractResultUrl(result?.data);
          if (resultUrl) {
            return res.status(200).json({
              success: true,
              model: 'Google Colab T4 (Saree Drape)',
              resultUrl,
            });
          }
        } catch (err) {
          cachedColabClient = null;
          errors.push(`Colab: ${err?.message || err}`);
          console.warn('[tryon] Colab URL failed, falling back:', err?.message || err);
        }
      }

      // 1. Primary HF Fallback: aet256/Qwen-Image-Edit-Rapid-AIO-Loras-Experimental (multi-image 4-step saree draping)
      try {
        const client = await getRapidClient(connectOpts);
        const result = await client.predict('/infer', {
          input_image_1: personBlob,
          input_image_2: sareeBlob,
          prompt: sareePrompt,
          lora_adapter: 'None',
          seed: 42,
          randomize_seed: true,
          guidance_scale: 1,
          steps: 4,
          target_megapixels: 0.55,
          highlight_protection: false,
        });
        const resultUrl = extractResultUrl(result?.data);
        if (resultUrl) {
          return res.status(200).json({
            success: true,
            model: 'Qwen-Image-Edit-Rapid-AIO (Saree Drape)',
            resultUrl,
          });
        }
      } catch (err) {
        cachedRapidClient = null;
        errors.push(`Rapid-AIO: ${err?.message || err}`);
        console.warn('[tryon] Rapid-AIO failed:', err?.message || err);
      }

      // 2. Fallback: OOTDiffusion DressCode (full-body Dress drape)
      try {
        const client = await Client.connect('levihsu/OOTDiffusion', connectOpts);
        const result = await client.predict('/process_dc', {
          vton_img: personBlob,
          garm_img: sareeBlob,
          category: 'Dress',
          n_samples: 1,
          n_steps: 20,
          image_scale: 2,
          seed: -1,
        });
        const resultUrl = extractResultUrl(result?.data);
        if (resultUrl) {
          return res.status(200).json({ success: true, model: 'levihsu/OOTDiffusion (Dress)', resultUrl });
        }
      } catch (err) {
        errors.push(`OOTDiffusion: ${err?.message || err}`);
        console.warn('[tryon] OOTDiffusion failed:', err?.message || err);
      }

      const hasPoseError = errors.some((e) => e.includes('IndexError'));
      const hasQuotaError = errors.some((e) => /ZeroGPU|quota|runs limit/i.test(e));
      return res.status(hasPoseError ? 422 : hasQuotaError ? 429 : 503).json({
        success: false,
        message: hasPoseError
          ? 'Could not detect a clear person/pose in the uploaded photo. Please upload a clear front-facing photo of a woman.'
          : hasQuotaError
            ? 'Free Hugging Face ZeroGPU daily limit reached for this HF_TOKEN. Wait for the quota reset or swap in another free HF_TOKEN in server/.env.'
            : 'Hugging Face Virtual Try-On Spaces are currently busy. Please retry in a moment.',
        details: errors,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
