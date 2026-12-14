
"use client";

import { useState, useRef, useEffect } from "react";
import {
  ImagePlus,
  Download,
  RotateCcw,
  Sun,
  Contrast,
  Palette,
  Droplets,
  X,
  Sparkles
} from "lucide-react";

const initialFilters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0
};

export default function PhotoEditor() {
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [preset, setPreset] = useState("normal");
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [crop, setCrop] = useState(null);
  const [resizeRatio, setResizeRatio] = useState("original");
  const [customWidth, setCustomWidth] = useState(1080);
  const [customHeight, setCustomHeight] = useState(1080);
  const [exportFormat, setExportFormat] = useState("image/jpeg");
  const [exportQuality, setExportQuality] = useState(90);
  const [cropMode, setCropMode] = useState(false);
  const cropStartRef = useRef(null);
  const cropStageRef = useRef(null);
  const inputRef = useRef(null);

  const presets = {
    normal: "Normal",
    vintage: "Vintage",
    cinematic: "Cinematic",
    bw: "Black & White",
    warm: "Warm",
    dreamy: "Dreamy"
  };

  const presetFilters = {
    normal: initialFilters,
    vintage: {
      brightness: 105, contrast: 90,
      saturation: 75, blur: 0
    },
    cinematic: {
      brightness: 95, contrast: 125,
      saturation: 115, blur: 0
    },
    bw: {
      brightness: 105, contrast: 120,
      saturation: 0, blur: 0
    },
    warm: {
      brightness: 110, contrast: 105,
      saturation: 125, blur: 0
    },
    dreamy: {
      brightness: 115, contrast: 90,
      saturation: 110, blur: 1
    }
  };

  const filterStyle = `
    brightness(${filters.brightness}%)
    contrast(${filters.contrast}%)
    saturate(${filters.saturation}%)
    blur(${filters.blur}px)
  `;

  function uploadImage(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Pilih file gambar yang valid.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 15 MB.");
      return;
    }

    const url = URL.createObjectURL(file);

    setImage(url);
    setImageName(file.name);
    setFilters(initialFilters);
    setPreset("normal");
    event.target.value = "";
  }

  function updateFilter(name, value) {
    setFilters(prev => ({
      ...prev,
      [name]: Number(value)
    }));

    setPreset("custom");
  }

  function selectPreset(name) {
    setPreset(name);
    setFilters(presetFilters[name]);
  }

  function resetEditor() {
  setFilters(initialFilters);
  setPreset("normal");
  setRotation(0);
  setFlipH(false);
  setFlipV(false);
  setCrop(null);
}

  function removeImage() {
    if (image) URL.revokeObjectURL(image);

    setImage(null);
    setImageName("");
    resetEditor();
  }

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);


  function downloadImage() {
    if (!image) return;

    const source = new window.Image();

    source.onload = () => {
      const stage = cropStageRef.current;
      const rect = stage?.getBoundingClientRect();

      let sx = 0;
      let sy = 0;
      let sw = source.naturalWidth;
      let sh = source.naturalHeight;

      if (crop && rect && rect.width > 0 && rect.height > 0) {
        const scaleX = source.naturalWidth / rect.width;
        const scaleY = source.naturalHeight / rect.height;

        sx = Math.max(0, crop.x * scaleX);
        sy = Math.max(0, crop.y * scaleY);

        sw = Math.min(
          source.naturalWidth - sx,
          crop.width * scaleX
        );

        sh = Math.min(
          source.naturalHeight - sy,
          crop.height * scaleY
        );
      }

      if (sw < 1 || sh < 1) {
        alert("Pilih area Crop yang lebih besar.");
        return;
      }

      const sideways = Math.abs(rotation) % 180 === 90;
      
      let outputWidth = Math.round(sideways ? sh : sw);
let outputHeight = Math.round(sideways ? sw : sh);

if (resizeRatio === "1:1") {
  outputWidth = 1080;
  outputHeight = 1080;
} else if (resizeRatio === "4:5") {
  outputWidth = 1080;
  outputHeight = 1350;
} else if (resizeRatio === "16:9") {
  outputWidth = 1920;
  outputHeight = 1080;
} else if (resizeRatio === "9:16") {
  outputWidth = 1080;
  outputHeight = 1920;
} else if (resizeRatio === "custom") {
  outputWidth = Math.max(1, Math.min(8000, Number(customWidth) || 1080));
  outputHeight = Math.max(1, Math.min(8000, Number(customHeight) || 1080));
}

const canvas = document.createElement("canvas");
canvas.width = outputWidth;
canvas.height = outputHeight;

      const rotatedWidth = Math.round(sideways ? sh : sw);

const rotatedHeight = Math.round(sideways ? sw : sh);

const orientedCanvas = document.createElement("canvas");
orientedCanvas.width = rotatedWidth;
orientedCanvas.height = rotatedHeight;

const orientedCtx = orientedCanvas.getContext("2d");

orientedCtx.translate(rotatedWidth / 2, rotatedHeight / 2);
orientedCtx.rotate((rotation * Math.PI) / 180);
orientedCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
orientedCtx.filter = filterStyle;

orientedCtx.drawImage(
  source,
  sx, sy, sw, sh,
  -sw / 2, -sh / 2, sw, sh
);

const ctx = canvas.getContext("2d");

const sourceRatio = rotatedWidth / rotatedHeight;
const targetRatio = outputWidth / outputHeight;

let cropX = 0;
let cropY = 0;
let cropWidth = rotatedWidth;
let cropHeight = rotatedHeight;

if (sourceRatio > targetRatio) {
  cropWidth = rotatedHeight * targetRatio;
  cropX = (rotatedWidth - cropWidth) / 2;
} else {
  cropHeight = rotatedWidth / targetRatio;
  cropY = (rotatedHeight - cropHeight) / 2;
}

ctx.drawImage(
  orientedCanvas,
  cropX, cropY, cropWidth, cropHeight,
  0, 0, outputWidth, outputHeight
);

    canvas.toBlob(
  blob => {
    if (!blob) {
      alert("Gagal membuat gambar.");
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const extension =
      blob.type === "image/png" ? "png" :
      blob.type === "image/webp" ? "webp" : "jpg";

    link.href = url;
    link.download = `NEXORA-Photo-Edited.${extension}`;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  exportFormat,
  exportFormat === "image/png" ? undefined : exportQuality / 100
);

    };

    source.onerror = () => {
      alert("Gagal memproses gambar.");
    };

    source.src = image;
  }


  function getCropPoint(event) {
    const rect = cropStageRef.current.getBoundingClientRect();

    return {
      x: Math.max(0, Math.min(event.clientX - rect.left, rect.width)),
      y: Math.max(0, Math.min(event.clientY - rect.top, rect.height))
    };
  }

  function startCrop(event) {
    if (!cropMode || !image) return;

    event.preventDefault();

    const point = getCropPoint(event);
    cropStartRef.current = point;

    setCrop({
      x: point.x,
      y: point.y,
      width: 0,
      height: 0
    });

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveCrop(event) {
    if (!cropMode || !cropStartRef.current) return;

    const point = getCropPoint(event);
    const start = cropStartRef.current;

    setCrop({
      x: Math.min(start.x, point.x),
      y: Math.min(start.y, point.y),
      width: Math.abs(point.x - start.x),
      height: Math.abs(point.y - start.y)
    });
  }

  function endCrop() {
    cropStartRef.current = null;
  }


  return (
    <main className="photo-editor-page">
      <header className="photo-editor-header">
<a href="/" className="photo-back-button">
  ← Kembali ke NEXORA AI
</a>
        <div>
          <div className="photo-editor-brand">
            <Sparkles size={22} />
            NEXORA
          </div>
          <h1>AI Photo Editor</h1>
          <p>Edit foto langsung di browser kamu.</p>
        </div>
      </header>

      <section className="photo-editor-layout">
        <div className="photo-editor-preview">
          {image ? (
            <>
              <button
                className="photo-remove-button"
                onClick={removeImage}
                aria-label="Hapus foto"
              >
                <X size={18} />
              </button>
              
<div
  ref={cropStageRef}
  style={{
    position: "relative",
    display: "inline-block",
    maxWidth: "100%",
    lineHeight: 0
  }}
>
  <img
    src={image}
    alt="Preview foto"
    style={{
      filter: filterStyle,
      transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`
    }}
  />

  {cropMode && (
    <div
      onPointerDown={startCrop}
      onPointerMove={moveCrop}
      onPointerUp={endCrop}
      onPointerCancel={endCrop}
      style={{
        position: "absolute",
        inset: 0,
        touchAction: "none",
        cursor: "crosshair"
      }}
    >
      {crop && (
        <div
          style={{
            position: "absolute",
            left: crop.x,
            top: crop.y,
            width: crop.width,
            height: crop.height,
            border: "2px dashed #c7a7ff",
            background: "#a855f722",
            boxSizing: "border-box",
            pointerEvents: "none"
          }}
        />
      )}
    </div>
  )}
</div>

            </>
          ) : (
            <div
              className="photo-upload-area"
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus size={52} />
              <h2>Upload Foto</h2>
              <p>Pilih foto dari galeri HP kamu</p>
              <span>JPG, PNG, WEBP · Maksimal 15 MB</span>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={uploadImage}
          />
        </div>

        <div className="photo-editor-controls">
          <div className="photo-panel-title">
            <h2>Pengaturan Foto</h2>
            <button onClick={resetEditor}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <div className="photo-filter-section">
                    
<div className="photo-filter-section">
  <h3>📐 Resize & Aspect Ratio</h3>

  <div className="photo-presets">
    {[
      ["original", "Original"],
      ["1:1", "1:1 Square"],
      ["4:5", "4:5 Portrait"],
      ["16:9", "16:9 Landscape"],
      ["9:16", "9:16 Story"]
    ].map(([value, label]) => (
      <button
        key={value}
        disabled={!image}
        className={resizeRatio === value ? "active" : ""}
        onClick={() => setResizeRatio(value)}
      >
        {label}
      </button>
    ))}
  </div>

  <div style={{
    display: "flex",
    gap: 10,
    marginTop: 12
  }}>
    <input
      type="number"
      min="1"
      max="8000"
      value={customWidth}
      onChange={e => setCustomWidth(e.target.value)}
      placeholder="Width"
      disabled={!image}
    />

    <input
      type="number"
      min="1"
      max="8000"
      value={customHeight}
      onChange={e => setCustomHeight(e.target.value)}
      placeholder="Height"
      disabled={!image}
    />
  </div>

  <button
    disabled={!image}
    onClick={() => setResizeRatio("custom")}
    className={resizeRatio === "custom" ? "active" : ""}
  >
    Gunakan Ukuran Custom
  </button>
  </div>

<div className="photo-filter-section">
  <h3>📦 Export Settings</h3>

  <label>Format Gambar</label>
  <select
    value={exportFormat}
    onChange={e => setExportFormat(e.target.value)}
    disabled={!image}
  >
    <option value="image/jpeg">JPG</option>
    <option value="image/png">PNG</option>
    <option value="image/webp">WEBP</option>
  </select>

  <label style={{ display: "block", marginTop: 14 }}>
    Kualitas: {exportQuality}%
  </label>

  <input
    type="range"
    min="10"
    max="100"
    value={exportQuality}
    onChange={e => setExportQuality(Number(e.target.value))}
    disabled={!image || exportFormat === "image/png"}
  />
</div>

<div className="photo-filter-section">
  <h3>✂️ Crop Foto</h3>

  <div className="photo-presets">
    <button
      disabled={!image}
      className={cropMode ? "active" : ""}
      onClick={() => {
        setCropMode(prev => !prev);
        setCrop(null);
      }}
    >
      {cropMode ? "Tutup Crop" : "Mulai Crop"}
    </button>

    <button
      disabled={!image || !crop || crop.width < 5 || crop.height < 5}
      onClick={() => {
        setCropMode(false);
      }}
    >
      Selesai Pilih Area
    </button>

    <button
      disabled={!image}
      onClick={() => setCrop(null)}
    >
      Reset Area
    </button>
  </div>

  <p style={{ fontSize: 12, color: "#b9aecb" }}>
    Aktifkan Crop, lalu tarik jari di atas foto untuk memilih area.
  </p>
</div>

  <h3>Transform Foto</h3>

  <div className="photo-presets">
    <button
      disabled={!image}
      onClick={() => setRotation(prev => (prev - 90 + 360) % 360)}
    >
      ↶ Putar Kiri
    </button>

    <button
      disabled={!image}
      onClick={() => setRotation(prev => (prev + 90) % 360)}
    >
      ↷ Putar Kanan
    </button>

    <button
      disabled={!image}
      className={flipH ? "active" : ""}
      onClick={() => setFlipH(prev => !prev)}
    >
      ↔ Flip Horizontal
    </button>

    <button
      disabled={!image}
      className={flipV ? "active" : ""}
      onClick={() => setFlipV(prev => !prev)}
    >
      ↕ Flip Vertikal
    </button>
  </div>
</div>

          <div className="photo-filter-section">
            <h3>Preset Filter</h3>
            <div className="photo-presets">
              {Object.entries(presets).map(([key, label]) => (
                <button
                  key={key}
                  className={preset === key ? "active" : ""}
                  onClick={() => selectPreset(key)}
                  disabled={!image}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="photo-adjustments">
            <h3>Adjustments</h3>

            {[
              {
                key: "brightness",
                label: "Brightness",
                icon: Sun,
                min: 0,
                max: 200
              },
              {
                key: "contrast",
                label: "Contrast",
                icon: Contrast,
                min: 0,
                max: 200
              },
              {
                key: "saturation",
                label: "Saturation",
                icon: Palette,
                min: 0,
                max: 200
              },
              {
                key: "blur",
                label: "Blur",
                icon: Droplets,
                min: 0,
                max: 10
              }
            ].map(item => {
              const Icon = item.icon;

              return (
                <div className="photo-slider" key={item.key}>
                  <div>
                    <span>
                      <Icon size={16} />
                      {item.label}
                    </span>
                    <b>
                      {filters[item.key]}
                      {item.key === "blur" ? "px" : "%"}
                    </b>
                  </div>

                  <input
                    type="range"
                    min={item.min}
                    max={item.max}
                    value={filters[item.key]}
                    disabled={!image}
                    onChange={e =>
                      updateFilter(item.key, e.target.value)
                    }
                  />
                </div>
              );
            })}
          </div>

          <button
            className="photo-upload-button"
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus size={18} />
            {image ? "Ganti Foto" : "Pilih Foto"}
          </button>

          <button
            className="photo-download-button"
            onClick={downloadImage}
            disabled={!image}
          >
            <Download size={19} />
            Download Hasil Edit
          </button>

          {imageName && (
            <p className="photo-file-name">
              Foto: {imageName}
            </p>
          )}
        </div>
      </section>

      <p className="photo-editor-footer">
        NEXORA Photo Editor · Private browser editing
      </p>
    </main>
  );
}
