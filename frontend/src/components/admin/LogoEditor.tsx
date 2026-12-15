import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Check, Move, X, ZoomIn } from "lucide-react";
import { Button } from "../ui/Button";
import { cn } from "../../lib/cn";

type FitMode = "cover" | "contain";

interface LogoEditorProps {
  file: File;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}

function roundedPath(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

export function LogoEditor({ file, onCancel, onConfirm }: LogoEditorProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [mode, setMode] = useState<FitMode>("contain");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [radius, setRadius] = useState(12);
  const [transparent, setTransparent] = useState(true);
  const [backgroundColor, setBackgroundColor] = useState("#0b0b0b");
  const [borderWidth, setBorderWidth] = useState(0);
  const [borderColor, setBorderColor] = useState("#d4bea2");
  const [resolution, setResolution] = useState(512);

  const sourceUrl = useMemo(() => URL.createObjectURL(file), [file]);

  useEffect(() => {
    return () => URL.revokeObjectURL(sourceUrl);
  }, [sourceUrl]);

  useEffect(() => {
    setReady(false);
    setLoadError(false);
    setMode("contain");
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setRadius(12);
    setTransparent(true);
    setBackgroundColor("#0b0b0b");
    setBorderWidth(0);
    setBorderColor("#d4bea2");
    setResolution(512);
  }, [sourceUrl]);

  function imageSize(containerSize: number) {
    const image = imageRef.current;
    if (!image?.naturalWidth || !image.naturalHeight) return null;
    const widthScale = containerSize / image.naturalWidth;
    const heightScale = containerSize / image.naturalHeight;
    const base = mode === "cover" ? Math.max(widthScale, heightScale) : Math.min(widthScale, heightScale);
    const scale = base * zoom;
    return { width: image.naturalWidth * scale, height: image.naturalHeight * scale };
  }

  function panLimits(containerSize: number) {
    const size = imageSize(containerSize);
    if (!size) return { x: 0, y: 0 };
    return {
      x: Math.max(0, (size.width - containerSize) / 2),
      y: Math.max(0, (size.height - containerSize) / 2),
    };
  }

  function changeZoom(value: number) {
    setZoom(value);
    setOffset({ x: 0, y: 0 });
  }

  function changeMode(nextMode: FitMode) {
    setMode(nextMode);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!ready) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const frame = frameRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !frame) return;

    const containerSize = frame.getBoundingClientRect().width;
    const limits = panLimits(containerSize);
    setOffset({
      x: Math.min(limits.x, Math.max(-limits.x, drag.offsetX + event.clientX - drag.x)),
      y: Math.min(limits.y, Math.max(-limits.y, drag.offsetY + event.clientY - drag.y)),
    });
  }

  function stopDragging(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  function confirm() {
    const image = imageRef.current;
    if (!image || !ready) return;

    const size = resolution;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) return;

    const cornerRadius = (radius / 100) * size;
    context.save();
    roundedPath(context, 0, 0, size, size, cornerRadius);
    context.clip();

    if (!transparent) {
      context.fillStyle = backgroundColor;
      context.fillRect(0, 0, size, size);
    }

    const dimensions = imageSize(size);
    if (!dimensions) return;
    const previewSize = frameRef.current?.getBoundingClientRect().width || size;
    const offsetScale = size / previewSize;
    const x = (size - dimensions.width) / 2 + offset.x * offsetScale;
    const y = (size - dimensions.height) / 2 + offset.y * offsetScale;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, x, y, dimensions.width, dimensions.height);
    context.restore();

    if (borderWidth > 0) {
      context.save();
      roundedPath(context, 0, 0, size, size, cornerRadius);
      context.clip();
      context.strokeStyle = borderColor;
      context.lineWidth = borderWidth * 2;
      context.stroke();
      context.restore();
    }

    canvas.toBlob((blob) => {
      if (!blob) return;
      onConfirm(new File([blob], `logo-quadrada-${size}.png`, { type: "image/png" }));
    }, "image/png");
  }

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/95 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Editor da logo">
      <div className="max-h-[95vh] w-full max-w-3xl overflow-y-auto border border-white/10 bg-ink-900 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Logo quadrada</p>
            <h2 className="mt-2 font-display text-2xl text-bone">Ajuste sua imagem</h2>
            <p className="mt-2 text-sm text-mist">Para cortar, escolha Preencher e arraste a imagem. Ajuste zoom, bordas e fundo; no site, a logo aparece em 44×44 px.</p>
          </div>
          <button type="button" onClick={onCancel} className="grid h-10 w-10 shrink-0 place-items-center border border-white/15 text-bone hover:border-cream/60" aria-label="Fechar editor">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex justify-center">
          <div
            className="w-full max-w-[420px] border border-white/10 p-2"
            style={{
              backgroundColor: "#202020",
              backgroundImage:
                "linear-gradient(45deg, #303030 25%, transparent 25%), linear-gradient(-45deg, #303030 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #303030 75%), linear-gradient(-45deg, transparent 75%, #303030 75%)",
              backgroundSize: "20px 20px",
              backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
            }}
          >
            <div
              ref={frameRef}
              className="relative aspect-square w-full cursor-grab touch-none overflow-hidden active:cursor-grabbing"
              style={{
                borderRadius: `${radius}%`,
                backgroundColor: transparent ? "transparent" : backgroundColor,
                boxShadow: borderWidth > 0 ? `inset 0 0 0 ${borderWidth}px ${borderColor}` : undefined,
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={stopDragging}
              onPointerCancel={stopDragging}
            >
              <img
                ref={imageRef}
                src={sourceUrl}
                alt="Pré-visualização da logo"
                draggable={false}
                onLoad={() => setReady(true)}
                onError={() => setLoadError(true)}
                className="pointer-events-none absolute inset-0 h-full w-full select-none"
                style={{
                  objectFit: mode,
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                  transformOrigin: "center",
                }}
              />
              {loadError && (
                <div className="absolute inset-0 grid place-items-center bg-ink p-6 text-center text-sm text-red-200">
                  Não foi possível abrir esta imagem. Tente um arquivo JPG, PNG ou WebP.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Enquadramento</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => changeMode("contain")}
                className={cn(
                  "border px-3 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe",
                  mode === "contain" ? "border-cream bg-cream text-onAccent" : "border-white/15 text-mist hover:border-cream/50",
                )}
              >
                Mostrar tudo
              </button>
              <button
                type="button"
                onClick={() => changeMode("cover")}
                className={cn(
                  "border px-3 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe",
                  mode === "cover" ? "border-cream bg-cream text-onAccent" : "border-white/15 text-mist hover:border-cream/50",
                )}
              >
                Cortar / Preencher
              </button>
            </div>
          </div>

          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Resolução do arquivo</span>
            <select value={resolution} onChange={(event) => setResolution(Number(event.target.value))} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone">
              <option value={256}>256 × 256 px</option>
              <option value={512}>512 × 512 px (recomendado)</option>
              <option value={1024}>1024 × 1024 px</option>
            </select>
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-[0.6rem] uppercase tracking-luxe text-mist">
              Cantos arredondados <span>{radius}%</span>
            </span>
            <input type="range" min={0} max={50} step={1} value={radius} onChange={(event) => setRadius(Number(event.target.value))} className="mt-4 w-full accent-[#d4bea2]" />
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-[0.6rem] uppercase tracking-luxe text-mist">
              Espessura da borda <span>{borderWidth}px</span>
            </span>
            <input type="range" min={0} max={24} step={1} value={borderWidth} onChange={(event) => setBorderWidth(Number(event.target.value))} className="mt-4 w-full accent-[#d4bea2]" />
          </label>

          <div className="flex flex-wrap items-end gap-4">
            <label className="flex items-center gap-2 pb-2 text-sm text-bone">
              <input type="checkbox" checked={transparent} onChange={(event) => setTransparent(event.target.checked)} />
              Fundo transparente
            </label>
            {!transparent && (
              <label className="block">
                <span className="text-[0.58rem] uppercase tracking-luxe text-mist">Cor do fundo</span>
                <input type="color" value={backgroundColor} onChange={(event) => setBackgroundColor(event.target.value)} className="mt-1 block h-10 w-16 border border-white/15 bg-ink" />
              </label>
            )}
            {borderWidth > 0 && (
              <label className="block">
                <span className="text-[0.58rem] uppercase tracking-luxe text-mist">Cor da borda</span>
                <input type="color" value={borderColor} onChange={(event) => setBorderColor(event.target.value)} className="mt-1 block h-10 w-16 border border-white/15 bg-ink" />
              </label>
            )}
          </div>

          <label className="block md:col-span-2">
            <span className="flex items-center gap-2 text-[0.6rem] uppercase tracking-luxe text-mist">
              <ZoomIn className="h-3.5 w-3.5" /> Zoom
            </span>
            <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(event) => changeZoom(Number(event.target.value))} className="mt-3 w-full accent-[#d4bea2]" />
          </label>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-mist">
            <Move className="h-3.5 w-3.5" /> Arraste a imagem para escolher o enquadramento.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onCancel}>Cancelar</Button>
            <Button onClick={confirm} disabled={!ready || loadError}>
              <Check className="h-4 w-4" /> Aplicar e salvar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}