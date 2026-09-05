import { Eraser, Pencil, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const COLORS = ["#2563eb", "#ef4444", "#111111"] as const;

export function SketchOverlay({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [color, setColor] = useState<string>(COLORS[0]);

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const previous = canvas.width > 0 && canvas.height > 0 ? canvas.toDataURL() : null;
      const width = document.documentElement.clientWidth;
      const height = Math.max(document.documentElement.scrollHeight, window.innerHeight);

      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      if (previous) {
        const image = new Image();
        image.onload = () => canvas.getContext("2d")?.drawImage(image, 0, 0);
        image.src = previous;
      }
    };

    resize();
    window.addEventListener("resize", resize);
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);

    return () => {
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, []);

  const position = (event: React.PointerEvent<HTMLCanvasElement>) => ({
    x: event.clientX + window.scrollX,
    y: event.clientY + window.scrollY,
  });

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = position(event);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const { x, y } = position(event);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finish = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-label="Sketch canvas"
        className="absolute left-0 top-0 z-40"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) drawing.current = false;
        }}
      />
      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-card px-3 py-2 shadow-lg">
        <span className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
          <Pencil className="h-3.5 w-3.5" /> Draw
        </span>
        <span className="text-sm font-medium text-muted-foreground">Pen:</span>
        {COLORS.map((currentColor) => (
          <button
            key={currentColor}
            type="button"
            aria-label={`Pen colour ${currentColor}`}
            aria-pressed={color === currentColor}
            onClick={() => setColor(currentColor)}
            style={{ backgroundColor: currentColor }}
            className={`h-6 w-6 rounded-full ${color === currentColor ? "ring-2 ring-ring ring-offset-2" : ""}`}
          />
        ))}
        <button
          type="button"
          onClick={clear}
          className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold"
        >
          <Eraser className="h-3.5 w-3.5" /> Clear
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 rounded-full bg-destructive px-3 py-1.5 text-sm font-semibold text-destructive-foreground"
        >
          <X className="h-3.5 w-3.5" /> Close
        </button>
      </div>
    </>
  );
}
