import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, ImagePlus, RefreshCw, Sparkles, UploadCloud, X } from 'lucide-react';
import api from '../../lib/api';
import { SilkButton, WovenBadge } from '../ui/LuxeUI';
import LoadingSpinner from '../ui/LoadingSpinner';
import LiveSareeMirror from './LiveSareeMirror';

const FALLBACK_SAREES = [
  {
    _id: 'studio-ivory-mulberry',
    product_name: 'Ivory & Mulberry Zari Plinth Saree',
    fabric: 'Kanchipuram Silk',
    image_path: '/assets/images/abstract-silk-glass.webp',
  },
  {
    _id: 'studio-silk-macro',
    product_name: 'Antique Copper Handloom Silk',
    fabric: 'Mulberry Silk',
    image_path: '/assets/images/fabric-macro-silk.webp',
  },
];

async function resizeImageForTryOn(file, maxDim = 960) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => resolve(blob || file),
        'image/jpeg',
        0.88
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function SareeTryOnStudio({ onBookWithSaree }) {
  const [personFile, setPersonFile] = useState(null);
  const [personPreview, setPersonPreview] = useState('');

  const [catalogSarees, setCatalogSarees] = useState([]);
  const [selectedSareeUrl, setSelectedSareeUrl] = useState(FALLBACK_SAREES[0].image_path);
  const [selectedSareeName, setSelectedSareeName] = useState(FALLBACK_SAREES[0].product_name);

  const [customSareeFile, setCustomSareeFile] = useState(null);
  const [customSareePreview, setCustomSareePreview] = useState('');

  const [generating, setGenerating] = useState(false);
  const [resultUrl, setResultUrl] = useState('');
  const [usedModel, setUsedModel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/products', { params: { category: 'Women', sub_category: 'Sarees', limit: 6 } })
      .then((res) => {
        if (!active) return;
        const list = (res.data?.products || []).filter((p) => p.image_path);
        if (list.length > 0) {
          setCatalogSarees(list);
          setSelectedSareeUrl(list[0].image_path);
          setSelectedSareeName(list[0].product_name);
        } else {
          setCatalogSarees(FALLBACK_SAREES);
        }
      })
      .catch(() => {
        if (active) setCatalogSarees(FALLBACK_SAREES);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (personPreview) URL.revokeObjectURL(personPreview);
      if (customSareePreview) URL.revokeObjectURL(customSareePreview);
    };
  }, [personPreview, customSareePreview]);

  const handlePersonChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (personPreview) URL.revokeObjectURL(personPreview);
    setPersonFile(file);
    setPersonPreview(URL.createObjectURL(file));
    setResultUrl('');
    setErrorMsg('');
  };

  const handleCustomSareeChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customSareePreview) URL.revokeObjectURL(customSareePreview);
    setCustomSareeFile(file);
    setCustomSareePreview(URL.createObjectURL(file));
    setSelectedSareeUrl('');
    setSelectedSareeName(file.name.replace(/\.[^.]+$/, ''));
    setResultUrl('');
    setErrorMsg('');
  };

  const handleGenerate = async () => {
    if (!personFile) {
      toast.error('Please upload a full-body photo of the woman first');
      return;
    }
    if (!customSareeFile && !selectedSareeUrl) {
      toast.error('Please choose a saree or upload a saree image');
      return;
    }

    setGenerating(true);
    setErrorMsg('');
    setResultUrl('');

    try {
      const formData = new FormData();
      const resizedPerson = await resizeImageForTryOn(personFile, 960);
      formData.append('personImage', resizedPerson, 'person.jpg');
      if (customSareeFile) {
        const resizedSaree = await resizeImageForTryOn(customSareeFile, 960);
        formData.append('sareeImage', resizedSaree, 'saree.jpg');
      } else {
        formData.append('sareeUrl', selectedSareeUrl);
      }

      const res = await api.post('/tryon', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      });

      if (res.data?.resultUrl) {
        setResultUrl(res.data.resultUrl);
        setUsedModel(res.data.model || 'CatVTON');
        toast.success('Saree drape preview ready');
      } else {
        setErrorMsg('No preview image was returned. Please try another photo.');
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Virtual Try-On service is currently unavailable. Please try again shortly.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const sareeChoices = catalogSarees.length > 0 ? catalogSarees : FALLBACK_SAREES;
  const [mode, setMode] = useState('mirror');

  return (
    <div className="ld-tactile-card bg-[#FFFCF6] p-6 sm:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#211B1B]/12">
        <div className="space-y-2">
          <WovenBadge tone="copper">Studio Preview // Virtual Saree Try-On</WovenBadge>
          <h2 className="ld-type-display-lg text-[#682E3B]">
            Try a Saree on Your <span className="italic text-[#211B1B]">Own Photograph</span>
          </h2>
          <p className="text-sm text-[#645B51] max-w-2xl">
            Use the instant Live Camera Mirror with a Nivi saree cutout, or upload a full-body portrait for AI saree draping.
          </p>
        </div>
        <div className="inline-flex rounded-[8px] border border-[#211B1B]/15 bg-[#E9DCC5]/45 p-1 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setMode('mirror')}
            className={`px-3 py-1.5 rounded-[6px] ld-mono text-[11px] cursor-pointer transition-colors ${
              mode === 'mirror' ? 'bg-[#682E3B] text-[#FFFCF6]' : 'text-[#211B1B] hover:bg-[#FFFCF6]/60'
            }`}
          >
            Live Camera Mirror
          </button>
          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`px-3 py-1.5 rounded-[6px] ld-mono text-[11px] cursor-pointer transition-colors ${
              mode === 'ai' ? 'bg-[#682E3B] text-[#FFFCF6]' : 'text-[#211B1B] hover:bg-[#FFFCF6]/60'
            }`}
          >
            AI Photo Try-On
          </button>
        </div>
      </div>

      {mode === 'mirror' ? (
        <LiveSareeMirror
          sarees={sareeChoices}
          selectedSaree={selectedCatalogSaree}
          onSelectSaree={setSelectedCatalogSaree}
          onBookDraping={onBookDraping}
        />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Step 1: Upload Woman's Photo */}
        <div className="lg:col-span-4 space-y-3">
          <p className="ld-mono text-xs text-[#8E4322]">01 // Woman&apos;s Photo</p>
          <label className="block cursor-pointer rounded-[12px] border border-dashed border-[#682E3B]/35 bg-[#F7F3EA] hover:border-[#682E3B] transition-colors overflow-hidden">
            {personPreview ? (
              <div className="relative aspect-[3/4]">
                <img
                  src={personPreview}
                  alt="Uploaded portrait for saree try-on"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    URL.revokeObjectURL(personPreview);
                    setPersonFile(null);
                    setPersonPreview('');
                    setResultUrl('');
                  }}
                  aria-label="Remove uploaded photo"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#211B1B]/80 text-[#FFFCF6] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="aspect-[3/4] flex flex-col items-center justify-center p-6 text-center gap-3">
                <span className="w-12 h-12 rounded-full bg-[#682E3B]/10 text-[#682E3B] inline-flex items-center justify-center">
                  <UploadCloud className="w-5 h-5" />
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#211B1B]">
                    Upload full-body photo
                  </p>
                  <p className="text-xs text-[#645B51]">
                    Front-facing portrait in clear light works best for pleats and pallu
                  </p>
                </div>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handlePersonChange}
              className="sr-only"
            />
          </label>
        </div>

        {/* Step 2: Select or Upload Saree */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="ld-mono text-xs text-[#8E4322]">02 // Select Saree</p>
            <label className="ld-mono text-xs text-[#682E3B] underline cursor-pointer inline-flex items-center gap-1">
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Upload own</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCustomSareeChange}
                className="sr-only"
              />
            </label>
          </div>

          {customSareePreview ? (
            <div className="relative aspect-[3/4] rounded-[12px] overflow-hidden border border-[#682E3B]">
              <img
                src={customSareePreview}
                alt="Custom uploaded saree"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(customSareePreview);
                  setCustomSareeFile(null);
                  setCustomSareePreview('');
                  setSelectedSareeUrl(sareeChoices[0].image_path);
                  setSelectedSareeName(sareeChoices[0].product_name);
                }}
                aria-label="Use catalog sarees instead"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#211B1B]/80 text-[#FFFCF6] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
              {sareeChoices.map((saree) => {
                const isSelected = !customSareeFile && selectedSareeUrl === saree.image_path;
                return (
                  <button
                    key={saree._id}
                    type="button"
                    onClick={() => {
                      setSelectedSareeUrl(saree.image_path);
                      setSelectedSareeName(saree.product_name);
                      setResultUrl('');
                    }}
                    className={`text-left rounded-[10px] overflow-hidden border transition-colors cursor-pointer bg-[#F7F3EA] ${
                      isSelected
                        ? 'border-[#682E3B] ring-2 ring-[#682E3B]'
                        : 'border-[#211B1B]/12 hover:border-[#682E3B]/45'
                    }`}
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-[#E9DCC5]">
                      <img
                        src={saree.image_path}
                        alt={saree.product_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-medium text-[#211B1B] line-clamp-1">
                        {saree.product_name}
                      </p>
                      <p className="ld-mono text-[10px] text-[#645B51] line-clamp-1">
                        {saree.fabric || 'Handloom Saree'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <SilkButton
            variant="primary"
            onClick={handleGenerate}
            disabled={generating || !personFile}
            className="w-full"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generating ? 'Draping Saree...' : 'Generate Saree Preview'}</span>
          </SilkButton>
        </div>

        {/* Step 3: Drape Output */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="ld-mono text-xs text-[#8E4322]">03 // Drape Result</p>
            {usedModel ? (
              <span className="ld-mono text-[10px] text-[#645B51]">{usedModel}</span>
            ) : null}
          </div>

          <div className="aspect-[3/4] rounded-[12px] border border-[#211B1B]/14 bg-[#F4EDE0] overflow-hidden flex flex-col items-center justify-center p-4 text-center">
            {generating ? (
              <LoadingSpinner label="Rendering full-body saree drape" />
            ) : resultUrl ? (
              <img
                src={resultUrl}
                alt={`Virtual try-on result wearing ${selectedSareeName}`}
                className="w-full h-full object-cover rounded-[8px]"
              />
            ) : errorMsg ? (
              <div className="space-y-3 px-4">
                <p className="text-xs text-[#682E3B] leading-relaxed">{errorMsg}</p>
                <SilkButton variant="secondary" onClick={handleGenerate} className="text-xs">
                  <RefreshCw className="w-3.5 h-3.5" /> Try Again
                </SilkButton>
              </div>
            ) : (
              <div className="space-y-2 px-4">
                <p className="ld-display text-xl text-[#682E3B]">Preview Canvas</p>
                <p className="text-xs text-[#645B51]">
                  Your draped saree preview will appear here once generated
                </p>
              </div>
            )}
          </div>

          {resultUrl ? (
            <div className="flex flex-wrap gap-2">
              <a
                href={resultUrl}
                download="luxedrape-saree-tryon.png"
                target="_blank"
                rel="noopener noreferrer"
                className="ld-btn ld-btn--outline text-xs flex-1 justify-center"
              >
                <Download className="w-3.5 h-3.5" /> Save Image
              </a>
              {onBookWithSaree ? (
                <SilkButton
                  variant="primary"
                  onClick={() => onBookWithSaree(selectedSareeName)}
                  className="flex-1 text-xs"
                >
                  Book Draping
                </SilkButton>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      )}
    </div>
  );
}
