import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Check, Move, X, ZoomIn } from "lucide-react";
import { Button } from "../ui/Button";
import { cn } from "../../lib/cn";

const OUTPUT_WIDTH = 480;
const OUTPUT_HEIGHT = 160;

type FitMode = "cover" | "contain";

interface LogoEditorProps {
  file: File;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}

export function LogoEditor({ file, onCancel, onConfirm }: LogoEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<FitMode>("cover");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [background, setBackground] = useState("transparent");

  const sourceUrl = useMemo(() => URL.createObjectURL(file), [file]);

  useEffect(() => {
    return () => URL.revokeObjectURL(sourceUrl);
  }, [sourceUrl]);

  useEffect(() => {
    const loaded = new Image();
    loaded.onload = () => {
      setImage(loaded);
      setMode("cover");
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    loaded.src = sourceUrl;
    return () => {
      loaded.onload = null;
    };
  }, [sourceUrl]);

  function baseScale(fitMode: FitMode) {
    if (!image) return 1;
    const widthScale = OUTPUT_WIDTH / image.naturalWidth;
    const heightScale = OUTPUT_HEIGHT / image.naturalHeight;
    return fitMode === "cover" ? Math.max(widthScale, heightScale) : Math.min(widthScale, heightScale);
  }

  function panLimits(fitMode = mode, zoomValue = zoom) {
    if (!image) return { x: 0, y: 0 };
    const scale = baseScale(fitMode) * zoomValue;
    return {
      x: Math.max(0, (image.naturalWidth * scale - OUTPUT_WIDTH) / 2),
      y: Math.max(0, (image.naturalHeight * scale - OUTPUT_HEIGHT) / 2),
    };
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    context.clearRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
    if (background !== "transparent") {
      context.fillStyle = background;
      context.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
    }
    if (!image) return;

    const scale = baseScale(mode) * zoom;
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const x = (OUTPUT_WIDTH - width) / 2 + offset.x;
    const y = (OUTPUT_HEIGHT - height) / 2 + offset.y;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, x, y, width, height);
  }, [background, image, mode, offset, zoom]);

  function changeZoom(value: number) {
    setZoom(value);
    setOffset({ x: 0, y: 0 });
  }

  function changeMode(nextMode: FitMode) {
    setMode(nextMode);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!image) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    const canvas = canvasRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !canvas) return;

    const bounds = canvas.getBoundingClientRect();
    const dx = (event.clientX - drag.x) * (OUTPUT_WIDTH / bounds.width);
    const dy = (event.clientY - drag.y) * (OUTPUT_HEIGHT / bounds.height);
    const limits = panLimits();
    setOffset({
      x: Math.min(limits.x, Math.max(-limits.x, drag.offsetX + dx)),
      y: Math.min(limits.y, Math.max(-limits.y, drag.offsetY + dy)),
    });
  }

  function stopDragging(event: PointerEvent<HTMLCanvasElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  function confirm() {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      onConfirm(new File([blob], "logo-480x160.png", { type: "image/png" }));
    }, "image/png");
  }

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/95 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Editor da logo">
      <div className="max-h-[95vh] w-full max-w-3xl overflow-y-auto border border-white/10 bg-ink-900 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Padronização da logo</p>
            <h2 className="mt-2 font-display text-2xl text-bone">Ajuste sua imagem</h2>
            <p className="mt-2 text-sm text-mist">A logo final terá sempre 480×160 px. Arraste para posicionar e use o zoom.</p>
          </div>
          <button type="button" onClick={onCancel} className="grid h-10 w-10 shrink-0 place-items-center border border-white/15 text-bone hover:border-cream/60" aria-label="Fechar editor">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-6 border border-white/10 p-2"
          style={{
            backgroundColor: "#202020",
            backgroundImage:
              "linear-gradient(45deg, #303030 25%, transparent 25%), linear-gradient(-45deg, #303030 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #303030 75%), linear-gradient(-45deg, transparent 75%, #303030 75%)",
            backgroundSize: "20px 20px",
            backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
          }}
        >
          <canvas
            ref={canvasRef}
            width={OUTPUT_WIDTH}
            height={OUTPUT_HEIGHT}
            className="block h-auto w-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
          />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Enquadramento</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => changeMode("cover")}
                className={cn(
                  "border px-3 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe",
                  mode === "cover" ? "border-cream bg-cream text-ink" : "border-white/15 text-mist hover:border-cream/50",
                )}
              >
                Preencher
              </button>
              <button
                type="button"
                onClick={() => changeMode("contain")}
                className={cn(
                  "border px-3 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe",
                  mode === "contain" ? "border-cream bg-cream text-ink" : "border-white/15 text-mist hover:border-cream/50",
                )}
              >
                Mostrar tudo
              </button>
            </div>
            <p className="mt-2 text-xs text-mist">
              {mode === "cover" ? "Preenche todo o espaço e pode cortar as bordas." : "Mostra a imagem inteira, sem cortar."}
            </p>
          </div>

          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Fundo</span>
            <select value={background} onChange={(event) => setBackground(event.target.value)} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone">
              <option value="transparent">Transparente</option>
              <option value="#0b0b0b">Escuro</option>
              <option value="#f4efe7">Claro</option>
            </select>
          </label>

          <label className="block md:col-span-2">
            <span className="flex items-center gap-2 text-[0.6rem] uppercase tracking-luxe text-mist">
              <ZoomIn className="h-3.5 w-3.5" /> Zoom
            </span>
            <input
              type="range"
              min={1}
              max={4}
              step={0.01}
              value={zoom}
              onChange={(event) => changeZoom(Number(event.target.value))}
              className="mt-3 w-full accent-[#d4bea2]"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-mist">
            <Move className="h-3.5 w-3.5" /> Arraste a imagem para escolher o enquadramento.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onCancel}>Cancelar</Button>
            <Button onClick={confirm} disabled={!image}>
              <Check className="h-4 w-4" /> Aplicar e salvar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}