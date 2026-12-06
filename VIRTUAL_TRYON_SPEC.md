# Luxe Drape — Virtual Try-On / Person-Photo-Preview Specification

## Current Codebase Status
- **Existing Features:** Full digital catalog, product detail zoom/crop inspection views, Razorpay checkout, and draping *appointment booking* (`DrapingPage.jsx`) with optional inspiration photo upload.
- **Missing Pipeline:** No ML/diffusion/warping model pipeline or person-photo-preview endpoint exists yet. **No model training has been performed**, and **no unapproved personal photos will be used**.

## Required Dataset & Permissions (Blocker)
To build and evaluate a virtual draping / person-photo-preview model safely:
1. **Format:** Paired high-resolution RGB images (`1024×1536` or `768×1024` JPEG/PNG):
   - `person_image`: Front/3-quarter standing full-body or upper-body photo under neutral studio lighting.
   - `garment_image`: Flat-lay or mannequin garment image (`saree`, `lehenga`, `kurta`) with clean background.
   - `mask / parse_map` (optional or generated via human-parsing pre-processor): Upper/lower garment & body-part segmentation.
2. **Quantity:**
   - **Fine-tuning / LoRA adaptation:** Minimum **500–2,000** diverse, paired person-garment samples across body types, skin tones, and drape styles.
   - **Validation / Test Set:** Separate **100–200** held-out pairs (never used in training).
3. **Permissions & Compliance:**
   - Explicit signed model/photographer release forms or licensed commercial dataset rights permitting ML fine-tuning and web preview rendering.

## Evaluation Criteria
- **Visual Fidelity:** Garment color/zari/pattern preservation (LPIPS ≤ 0.15, SSIM ≥ 0.80 on held-out pairs).
- **Anatomical Alignment:** Natural pleat/pallu drape without limb distortion or background bleed.
- **Latency Budget:** ≤ 8 seconds per preview generation on dedicated GPU inference (e.g., Modal/Replicate/RunPod), with client-side image compression (`< 2 MB`) before upload.
