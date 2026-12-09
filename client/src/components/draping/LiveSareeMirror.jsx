import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, CameraOff, Download, FlipHorizontal, ImagePlus, Sparkles } from 'lucide-react';
import { SilkButton } from '../ui/LuxeUI';

function drawNiviSareeCutout(ctx, w, h, fabricImg, { scale, yOffset, opacity, showGuide }) {
  const cx = w * 0.5;
  const topY = h * 0.22 + yOffset;
  const sareeH = h * 0.72 * scale;
  const shoulderW = w * 0.34 * scale;
  const waistW = w * 0.25 * scale;
  const hemW = w * 0.42 * scale;

  const waistY = topY + sareeH * 0.28;
  const hemY = topY + sareeH;

  if (showGuide) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 252, 246, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    // Shoulder line
    ctx.beginPath();
    ctx.moveTo(cx - shoulderW * 0.65, topY);
    ctx.lineTo(cx + shoulderW * 0.65, topY);
    ctx.stroke();
    // Waist line
    ctx.beginPath();
    ctx.moveTo(cx - waistW * 0.7, waistY);
    ctx.lineTo(cx + waistW * 0.7, waistY);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = opacity;

  // Prepare fabric pattern or fallback Mulberry gradient
  let fillStyle = '#682E3B';
  if (fabricImg && fabricImg.complete && fabricImg.naturalWidth > 0) {
    const patternCanvas = document.createElement('canvas');
    const tileSize = Math.max(120, Math.round(w * 0.32));
    patternCanvas.width = tileSize;
    patternCanvas.height = tileSize;
    const pCtx = patternCanvas.getContext('2d');
    pCtx.drawImage(fabricImg, 0, 0, tileSize, tileSize);
    fillStyle = ctx.createPattern(patternCanvas, 'repeat') || '#682E3B';
  }

  // 1. Fitted Blouse (upper torso)
  ctx.beginPath();
  ctx.moveTo(cx - shoulderW * 0.48, topY);
  ctx.lineTo(cx + shoulderW * 0.48, topY);
  ctx.lineTo(cx + waistW * 0.52, waistY);
  ctx.lineTo(cx - waistW * 0.52, waistY);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.fillStyle = 'rgba(33, 27, 27, 0.22)';
  ctx.fill();

  // 2. Floor-length Pleated Skirt
  ctx.beginPath();
  ctx.moveTo(cx - waistW * 0.54, waistY);
  ctx.lineTo(cx + waistW * 0.54, waistY);
  ctx.lineTo(cx + hemW * 0.54, hemY);
  ctx.lineTo(cx - hemW * 0.54, hemY);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();

  // Vertical Nivi pleat shading
  ctx.save();
  ctx.clip();
  const pleatCount = 7;
  const pleatTopW = (waistW * 0.48) / pleatCount;
  const pleatBotW = (hemW * 0.48) / pleatCount;
  for (let i = 0; i < pleatCount; i++) {
    const xTop = cx - waistW * 0.24 + i * pleatTopW;
    const xBot = cx - hemW * 0.24 + i * pleatBotW;
    const grad = ctx.createLinearGradient(xBot, waistY, xBot + pleatBotW, waistY);
    grad.addColorStop(0, 'rgba(20, 12, 14, 0.36)');
    grad.addColorStop(0.45, 'rgba(255, 252, 246, 0.14)');
    grad.addColorStop(1, 'rgba(20, 12, 14, 0.28)');
    ctx.beginPath();
    ctx.moveTo(xTop, waistY);
    ctx.lineTo(xTop + pleatTopW, waistY);
    ctx.lineTo(xBot + pleatBotW, hemY);
    ctx.lineTo(xBot, hemY);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.restore();

  // 3. Diagonal Left-Shoulder Pallu
  ctx.beginPath();
  ctx.moveTo(cx - shoulderW * 0.52, topY - 4);
  ctx.lineTo(cx - shoulderW * 0.12, topY - 4);
  ctx.lineTo(cx + waistW * 0.56, waistY + 10);
  ctx.lineTo(cx - waistW * 0.42, waistY + 18);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();

  const palluGrad = ctx.createLinearGradient(cx - shoulderW * 0.5, topY, cx + waistW * 0.5, waistY);
  palluGrad.addColorStop(0, 'rgba(255, 252, 246, 0.16)');
  palluGrad.addColorStop(0.5, 'rgba(33, 27, 27, 0.10)');
  palluGrad.addColorStop(1, 'rgba(33, 27, 27, 0.28)');
  ctx.fillStyle = palluGrad;
  ctx.fill();

  ctx.restore();
}

export default function LiveSareeMirror({ sarees, selectedSaree, onSelectSaree, onBookDraping }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fabricImgRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [mirrored, setMirrored] = useState(true);
  const [showGuide, setShowGuide] = useState(true);
  const [scale, setScale] = useState(1.0);
  const [yOffset, setYOffset] = useState(0);
  const [opacity, setOpacity] = useState(0.88);
  const [customSareePreview, setCustomSareePreview] = useState('');
  const [capturedUrl, setCapturedUrl] = useState('');

  const activeSareeSrc = customSareePreview || selectedSaree?.image_path || '/assets/images/abstract-silk-glass.webp';

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = activeSareeSrc;
    img.onload = () => {
      fabricImgRef.current = img;
    };
  }, [activeSareeSrc]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      toast.error('Camera access denied or unavailable. Please allow camera permission.');
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    let rafId;
    const renderFrame = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas && video && cameraActive && video.readyState >= 2) {
        const w = canvas.width;
        const h = canvas.height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);

        ctx.save();
        if (mirrored) {
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();

        drawNiviSareeCutout(ctx, w, h, fabricImgRef.current, {
          scale,
          yOffset,
          opacity,
          showGuide,
        });
      }
      rafId = requestAnimationFrame(renderFrame);
    };
    if (cameraActive) {
      rafId = requestAnimationFrame(renderFrame);
    }
    return () => cancelAnimationFrame(rafId);
  }, [cameraActive, mirrored, showGuide, scale, yOffset, opacity]);

  const handleSareeFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customSareePreview) URL.revokeObjectURL(customSareePreview);
    setCustomSareePreview(URL.createObjectURL(file));
    toast.success('Saree fabric updated on mirror');
  };

  const handleCapture = () => {
    if (!canvasRef.current || !cameraActive) {
      toast.error('Start the camera first to capture a preview.');
      return;
    }
    setCapturedUrl(canvasRef.current.toDataURL('image/png'));
    toast.success('Captured saree mirror preview!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Live Camera Mirror */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between">
          <p className="ld-mono text-[11px] uppercase tracking-[0.12em] text-[#645B51]">
            01 // Live Camera Mirror
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMirrored((v) => !v)}
              className="ld-mono text-[11px] px-2 py-1 rounded border border-[#211B1B]/20 text-[#211B1B] hover:bg-[#FFFCF6] cursor-pointer inline-flex items-center gap-1"
            >
              <FlipHorizontal className="w-3 h-3" /> Flip
            </button>
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="ld-mono text-[11px] px-2 py-1 rounded border border-[#211B1B]/20 text-[#211B1B] hover:bg-[#FFFCF6] cursor-pointer"
            >
              {showGuide ? 'Hide Guide' : 'Show Guide'}
            </button>
          </div>
        </div>

        <div className="relative aspect-[3/4] rounded-[12px] overflow-hidden border border-[#211B1B]/20 bg-[#211B1B] flex items-center justify-center">
          <video ref={videoRef} playsInline muted className="hidden" />
          <canvas
            ref={canvasRef}
            width={540}
            height={720}
            className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
          />
          {!cameraActive ? (
            <div className="p-6 text-center space-y-3 text-[#E9DCC5]">
              <Camera className="w-8 h-8 mx-auto text-[#E2A284]" />
              <p className="text-sm">Stand in front of your camera and align your shoulders &amp; waist to the Nivi saree cutout.</p>
              <SilkButton type="button" onClick={startCamera}>
                <Camera className="w-4 h-4 mr-1.5" /> Start Camera
              </SilkButton>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {cameraActive ? (
            <>
              <SilkButton type="button" onClick={handleCapture} className="flex-1">
                <Sparkles className="w-4 h-4 mr-1.5" /> Capture Preview
              </SilkButton>
              <SilkButton type="button" variant="secondary" onClick={stopCamera}>
                <CameraOff className="w-4 h-4 mr-1.5" /> Stop
              </SilkButton>
            </>
          ) : null}
        </div>

        {/* Alignment Sliders */}
        <div className="p-3 rounded-[10px] bg-[#FFFCF6]/75 border border-[#211B1B]/12 space-y-2 text-xs">
          <label className="flex items-center justify-between gap-3">
            <span className="ld-mono text-[11px] text-[#645B51]">Scale ({scale.toFixed(2)}x)</span>
            <input type="range" min="0.6" max="1.4" step="0.02" value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-36 accent-[#682E3B]" />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span className="ld-mono text-[11px] text-[#645B51]">Vertical ({yOffset}px)</span>
            <input type="range" min="-120" max="120" step="4" value={yOffset} onChange={(e) => setYOffset(Number(e.target.value))} className="w-36 accent-[#682E3B]" />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span className="ld-mono text-[11px] text-[#645B51]">Opacity ({Math.round(opacity * 100)}%)</span>
            <input type="range" min="0.5" max="1" step="0.02" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-36 accent-[#682E3B]" />
          </label>
        </div>
      </div>

      {/* Middle: Saree Picker + Camera Snap */}
      <div className="lg:col-span-3 space-y-3">
        <div className="flex items-center justify-between">
          <p className="ld-mono text-[11px] uppercase tracking-[0.12em] text-[#645B51]">
            02 // Saree Fabric
          </p>
          <label className="ld-mono text-[11px] text-[#682E3B] underline cursor-pointer inline-flex items-center gap-1">
            <ImagePlus className="w-3.5 h-3.5" /> Snap / Upload
            <input type="file" accept="image/*" capture="environment" onChange={handleSareeFile} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
          {sarees.map((item) => {
            const active = !customSareePreview && selectedSaree?._id === item._id;
            return (
              <button
                key={item._id}
                type="button"
                onClick={() => {
                  setCustomSareePreview('');
                  onSelectSaree(item);
                }}
                className={`text-left rounded-[8px] overflow-hidden border transition-all cursor-pointer bg-[#FFFCF6] ${
                  active ? 'border-[#682E3B] ring-2 ring-[#682E3B]/30' : 'border-[#211B1B]/15 hover:border-[#682E3B]/50'
                }`}
              >
                <div className="aspect-[4/3] bg-[#E9DCC5] overflow-hidden">
                  <img src={item.image_path} alt={item.product_name} className="w-full h-full object-cover" />
                </div>
                <p className="p-1.5 text-[11px] font-medium text-[#211B1B] truncate">{item.product_name}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Captured Result */}
      <div className="lg:col-span-4 space-y-3">
        <p className="ld-mono text-[11px] uppercase tracking-[0.12em] text-[#645B51]">
          03 // Captured Preview
        </p>
        <div className="aspect-[3/4] rounded-[12px] overflow-hidden border border-[#211B1B]/15 bg-[#E9DCC5]/45 flex items-center justify-center">
          {capturedUrl ? (
            <img src={capturedUrl} alt="Captured saree mirror preview" className="w-full h-full object-cover" />
          ) : (
            <p className="px-6 text-center text-xs text-[#645B51]">
              Start the camera, align to the cutout, and click Capture Preview.
            </p>
          )}
        </div>
        {capturedUrl ? (
          <div className="flex flex-wrap gap-2">
            <a href={capturedUrl} download="luxe-drape-mirror.png" className="ld-btn ld-btn--secondary flex-1 text-center">
              <Download className="w-3.5 h-3.5" /> Save Image
            </a>
            {onBookDraping ? (
              <SilkButton type="button" onClick={onBookDraping} className="flex-1">
                Book Draping
              </SilkButton>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
