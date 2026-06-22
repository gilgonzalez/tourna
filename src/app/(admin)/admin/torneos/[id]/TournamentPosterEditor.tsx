"use client";

import type Konva from "konva";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ImagePlus,
  Layers3,
  RotateCcw,
  Trash2,
  Type,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Image as KonvaImage, Layer, Rect, Stage, Text, Transformer } from "react-konva";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type TextAlign = "left" | "center" | "right";
type TextStyle = "normal" | "bold" | "italic" | "bold italic";
type TextDecoration = "" | "underline" | "line-through";

type BasePosterElement = {
  id: string;
  x: number;
  y: number;
  rotation: number;
  opacity: number;
};

type PosterTextElement = BasePosterElement & {
  type: "text";
  width: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  fill: string;
  align: TextAlign;
  fontStyle: TextStyle;
  stroke: string;
  strokeWidth: number;
  textDecoration: TextDecoration;
  lineHeight: number;
  letterSpacing: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
};

type PosterImageElement = BasePosterElement & {
  type: "image";
  width: number;
  height: number;
  src: string;
  name: string;
};

type PosterElement = PosterTextElement | PosterImageElement;

type CanvasPreset = {
  id: string;
  label: string;
  width: number;
  height: number;
};

type FontOption = {
  label: string;
  family: string;
};

type TournamentPosterEditorProps = {
  title: string;
  description: string;
  loadingLabel: string;
  tournamentName: string;
  dateLabel: string;
  cityLabel: string | null;
  posterUrl: string | null;
};

const PRESETS: CanvasPreset[] = [
  { id: "poster", label: "Cartel 4:5", width: 900, height: 1125 },
  { id: "square", label: "Post cuadrado", width: 1080, height: 1080 },
  { id: "landscape", label: "Banner horizontal", width: 1400, height: 788 },
];

const FONT_OPTIONS: FontOption[] = [
  { label: "Inter", family: "Inter" },
  { label: "Manrope", family: "Manrope" },
  { label: "Poppins", family: "Poppins" },
  { label: "Outfit", family: "Outfit" },
  { label: "Plus Jakarta Sans", family: "Plus Jakarta Sans" },
  { label: "DM Sans", family: "DM Sans" },
  { label: "Montserrat", family: "Montserrat" },
  { label: "Space Grotesk", family: "Space Grotesk" },
  { label: "Playfair Display", family: "Playfair Display" },
  { label: "Bebas Neue", family: "Bebas Neue" },
  { label: "Arial", family: "Arial" },
  { label: "Georgia", family: "Georgia" },
];

const inputClassName =
  "mt-1.5 w-full rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-sm outline-none";
const colorInputClassName =
  "mt-1.5 h-11 w-full rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-1";
const panelClassName = "rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-4";

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function clampOpacity(value: number) {
  return Math.min(1, Math.max(0, value));
}

function numberOrFallback(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function createTextElement(
  text: string,
  x: number,
  y: number,
  width: number,
  overrides: Partial<PosterTextElement> = {},
): PosterTextElement {
  return {
    id: createId("text"),
    type: "text",
    x,
    y,
    width,
    rotation: 0,
    opacity: 1,
    text,
    fontSize: 32,
    fontFamily: "Inter",
    fill: "#ffffff",
    align: "left",
    fontStyle: "bold",
    stroke: "#000000",
    strokeWidth: 0,
    textDecoration: "",
    lineHeight: 1.1,
    letterSpacing: 0,
    shadowColor: "#000000",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    ...overrides,
  };
}

function createTemplateElements(tournamentName: string, dateLabel: string, cityLabel: string | null): PosterElement[] {
  const items: PosterElement[] = [
    createTextElement(tournamentName, 72, 72, 760, {
      fontSize: 76,
      fontFamily: "Bebas Neue",
      letterSpacing: 1.5,
      strokeWidth: 1,
      stroke: "#0f172a",
    }),
    createTextElement(dateLabel, 72, 174, 760, {
      fontSize: 28,
      fontFamily: "Space Grotesk",
      fill: "#d7f46a",
      fontStyle: "bold",
      letterSpacing: 0.4,
    }),
  ];

  if (cityLabel) {
    items.push(
      createTextElement(cityLabel, 72, 220, 760, {
        fontSize: 22,
        fontFamily: "Manrope",
        fontStyle: "normal",
        fill: "#e5e7eb",
      }),
    );
  }

  return items;
}

function useLoadedImage(src: string | null) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) {
      setImage(null);
      return;
    }

    const nextImage = new window.Image();
    nextImage.crossOrigin = "anonymous";
    nextImage.onload = () => setImage(nextImage);
    nextImage.onerror = () => setImage(null);
    nextImage.src = src;
  }, [src]);

  return image;
}

function InspectorField(props: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-sm text-[var(--muted)]">
      {props.label}
      {props.children}
    </label>
  );
}

function PosterAsset(props: {
  element: PosterImageElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (next: PosterImageElement) => void;
  registerNode: (id: string, node: unknown) => void;
}) {
  const image = useLoadedImage(props.element.src);

  return (
    <KonvaImage
      ref={(node) => props.registerNode(props.element.id, node)}
      image={image ?? undefined}
      x={props.element.x}
      y={props.element.y}
      width={props.element.width}
      height={props.element.height}
      rotation={props.element.rotation}
      opacity={props.element.opacity}
      draggable
      onClick={props.onSelect}
      onTap={props.onSelect}
      onDragEnd={(event) =>
        props.onChange({
          ...props.element,
          x: event.target.x(),
          y: event.target.y(),
        })
      }
      onTransformEnd={(event) => {
        const node = event.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();

        node.scaleX(1);
        node.scaleY(1);

        props.onChange({
          ...props.element,
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
          width: Math.max(40, node.width() * scaleX),
          height: Math.max(40, node.height() * scaleY),
        });
      }}
      stroke={props.isSelected ? "#c7ff3f" : undefined}
      strokeWidth={props.isSelected ? 2 : 0}
    />
  );
}

export default function TournamentPosterEditor(props: TournamentPosterEditorProps) {
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const backgroundInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const nodeMapRef = useRef<Record<string, unknown>>({});
  const canvasAreaRef = useRef<HTMLDivElement | null>(null);

  const [presetId, setPresetId] = useState<string>(PRESETS[0].id);
  const [backgroundColor, setBackgroundColor] = useState("#0f172a");
  const [backgroundSrc, setBackgroundSrc] = useState<string | null>(props.posterUrl);
  const [elements, setElements] = useState<PosterElement[]>(() =>
    createTemplateElements(props.tournamentName, props.dateLabel, props.cityLabel),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fontVersion, setFontVersion] = useState(0);

  const canvasPreset = useMemo(
    () => PRESETS.find((preset) => preset.id === presetId) ?? PRESETS[0],
    [presetId],
  );
  const backgroundImage = useLoadedImage(backgroundSrc);

  const selectedElement = useMemo(
    () => elements.find((element) => element.id === selectedId) ?? null,
    [elements, selectedId],
  );
  const layersForSidebar = useMemo(() => [...elements].reverse(), [elements]);

  useEffect(() => {
    document.fonts?.ready.then(() => {
      setFontVersion((current) => current + 1);
    });
  }, []);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) {
      return;
    }

    if (!selectedId) {
      transformer.nodes([]);
      transformer.getLayer()?.batchDraw();
      return;
    }

    const targetNode = nodeMapRef.current[selectedId];
    if (!targetNode) {
      transformer.nodes([]);
      transformer.getLayer()?.batchDraw();
      return;
    }

    transformer.nodes([targetNode as never]);
    transformer.getLayer()?.batchDraw();
  }, [selectedId, elements, fontVersion]);

  function registerNode(id: string, node: unknown) {
    if (!node) {
      delete nodeMapRef.current[id];
      return;
    }

    nodeMapRef.current[id] = node;
  }

  function updateElement(nextElement: PosterElement) {
    setElements((current) => current.map((element) => (element.id === nextElement.id ? nextElement : element)));
  }

  function deleteSelectedElement() {
    if (!selectedId) {
      return;
    }

    setElements((current) => current.filter((element) => element.id !== selectedId));
    setSelectedId(null);
  }

  function duplicateSelectedElement() {
    if (!selectedElement) {
      return;
    }

    const duplicate: PosterElement =
      selectedElement.type === "text"
        ? {
            ...selectedElement,
            id: createId("text"),
            x: selectedElement.x + 24,
            y: selectedElement.y + 24,
            text: `${selectedElement.text} copia`,
          }
        : {
            ...selectedElement,
            id: createId("image"),
            x: selectedElement.x + 24,
            y: selectedElement.y + 24,
            name: `${selectedElement.name} copia`,
          };

    setElements((current) => [...current, duplicate]);
    setSelectedId(duplicate.id);
  }

  function moveSelected(delta: 1 | -1) {
    if (!selectedId) {
      return;
    }

    setElements((current) => {
      const index = current.findIndex((element) => element.id === selectedId);
      if (index === -1) {
        return current;
      }

      const targetIndex = Math.min(current.length - 1, Math.max(0, index + delta));
      if (targetIndex === index) {
        return current;
      }

      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      return next;
    });
  }

  function addTextBlock() {
    const nextElement = createTextElement("Nuevo texto", 80, 320, Math.min(760, canvasPreset.width - 140), {
      fontFamily: "Poppins",
      fontSize: 42,
      strokeWidth: 0,
    });

    setElements((current) => [...current, nextElement]);
    setSelectedId(nextElement.id);
  }

  function restoreTemplate() {
    setElements(createTemplateElements(props.tournamentName, props.dateLabel, props.cityLabel));
    setSelectedId(null);
  }

  function handleBackgroundUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setBackgroundSrc(URL.createObjectURL(file));
    event.target.value = "";
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }

    const nextElements = files.map<PosterImageElement>((file, index) => ({
      id: createId("image"),
      type: "image",
      x: 72 + index * 32,
      y: canvasPreset.height - 220 - index * 12,
      width: 180,
      height: 180,
      rotation: 0,
      opacity: 1,
      src: URL.createObjectURL(file),
      name: file.name,
    }));

    setElements((current) => [...current, ...nextElements]);
    setSelectedId(nextElements[nextElements.length - 1]?.id ?? null);
    event.target.value = "";
  }

  function exportPoster() {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    const dataUrl = stage.toDataURL({ pixelRatio: 2 });
    const link = document.createElement("a");
    const slug = props.tournamentName.toLowerCase().replace(/\s+/g, "-");
    link.download = `${slug || "cartel"}-poster.png`;
    link.href = dataUrl;
    link.click();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
        <CardDescription>{props.description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <div className={`${panelClassName} flex flex-wrap items-end gap-3`}>
            <div className="min-w-[180px] flex-1">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">Formato</div>
              <select value={presetId} onChange={(event) => setPresetId(event.target.value)} className={inputClassName}>
                {PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label} ({preset.width}x{preset.height})
                  </option>
                ))}
              </select>
            </div>

            <div className="w-[110px]">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">Fondo</div>
              <input
                type="color"
                value={backgroundColor}
                onChange={(event) => setBackgroundColor(event.target.value)}
                className={colorInputClassName}
              />
            </div>

            <Button type="button" variant="secondary" onClick={() => backgroundInputRef.current?.click()}>
              <ImagePlus className="h-4 w-4" />
              Fondo
            </Button>
            <Button type="button" variant="secondary" onClick={() => imageInputRef.current?.click()}>
              <Layers3 className="h-4 w-4" />
              Imagen
            </Button>
            <Button type="button" variant="secondary" onClick={addTextBlock}>
              <Type className="h-4 w-4" />
              Texto
            </Button>
            <Button type="button" variant="secondary" onClick={restoreTemplate}>
              <RotateCcw className="h-4 w-4" />
              Restaurar
            </Button>
            <Button type="button" onClick={exportPoster}>
              <Download className="h-4 w-4" />
              Exportar PNG
            </Button>
          </div>

          <div ref={canvasAreaRef} className="overflow-auto rounded-[28px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
            <div className="flex min-h-[calc(100vh-18rem)] w-full items-start justify-center">
              <div
                className="rounded-[30px] border border-[var(--line-strong)] bg-[var(--surface)] p-3 shadow-[var(--shadow-soft)]"
                style={{ width: canvasPreset.width + 24 }}
              >
                <Stage
                  ref={stageRef}
                  width={canvasPreset.width}
                  height={canvasPreset.height}
                  onMouseDown={(event) => {
                    if (event.target === event.target.getStage()) {
                      setSelectedId(null);
                    }
                  }}
                >
                  <Layer>
                    <Rect width={canvasPreset.width} height={canvasPreset.height} fill={backgroundColor} />
                    {backgroundImage ? (
                      <KonvaImage
                        image={backgroundImage}
                        width={canvasPreset.width}
                        height={canvasPreset.height}
                        listening={false}
                      />
                    ) : null}
                  </Layer>

                  <Layer key={fontVersion}>
                    {elements.map((element) => {
                      const isSelected = element.id === selectedId;

                      if (element.type === "text") {
                        return (
                          <Text
                            key={element.id}
                            ref={(node) => registerNode(element.id, node)}
                            x={element.x}
                            y={element.y}
                            width={element.width}
                            rotation={element.rotation}
                            opacity={element.opacity}
                            text={element.text}
                            fontSize={element.fontSize}
                            fontFamily={element.fontFamily}
                            fill={element.fill}
                            align={element.align}
                            fontStyle={element.fontStyle}
                            stroke={element.stroke}
                            strokeWidth={isSelected ? Math.max(element.strokeWidth, 0.8) : element.strokeWidth}
                            textDecoration={element.textDecoration}
                            lineHeight={element.lineHeight}
                            letterSpacing={element.letterSpacing}
                            shadowColor={element.shadowColor}
                            shadowBlur={element.shadowBlur}
                            shadowOffsetX={element.shadowOffsetX}
                            shadowOffsetY={element.shadowOffsetY}
                            draggable
                            onClick={() => setSelectedId(element.id)}
                            onTap={() => setSelectedId(element.id)}
                            onDragEnd={(event) =>
                              updateElement({
                                ...element,
                                x: event.target.x(),
                                y: event.target.y(),
                              })
                            }
                            onTransformEnd={(event) => {
                              const node = event.target;
                              const scaleX = node.scaleX();

                              node.scaleX(1);
                              node.scaleY(1);

                              updateElement({
                                ...element,
                                x: node.x(),
                                y: node.y(),
                                rotation: node.rotation(),
                                width: Math.max(120, node.width() * scaleX),
                                fontSize: Math.max(12, Math.round(element.fontSize * scaleX)),
                              });
                            }}
                            strokeEnabled
                            strokeScaleEnabled={false}
                          />
                        );
                      }

                      return (
                        <PosterAsset
                          key={element.id}
                          element={element}
                          isSelected={isSelected}
                          onSelect={() => setSelectedId(element.id)}
                          onChange={updateElement}
                          registerNode={registerNode}
                        />
                      );
                    })}

                    <Transformer
                      ref={transformerRef}
                      rotateEnabled
                      enabledAnchors={[
                        "top-left",
                        "top-right",
                        "bottom-left",
                        "bottom-right",
                        "middle-left",
                        "middle-right",
                      ]}
                      boundBoxFunc={(oldBox, newBox) => {
                        if (newBox.width < 40 || newBox.height < 24) {
                          return oldBox;
                        }

                        return newBox;
                      }}
                    />
                  </Layer>
                </Stage>
              </div>
            </div>
          </div>

          <input
            ref={backgroundInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleBackgroundUpload}
          />
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleImageUpload}
          />
        </div>

        <div className="space-y-4 xl:sticky xl:top-6 xl:max-h-[calc(100vh-8rem)] xl:overflow-auto xl:pr-1">
          <div className={panelClassName}>
            <div className="text-sm font-semibold">Capas</div>
            <div className="mt-3 space-y-2">
              {layersForSidebar.map((element, index) => {
                const isSelected = element.id === selectedId;
                const label = element.type === "text" ? element.text || `Texto ${index + 1}` : element.name;

                return (
                  <button
                    key={element.id}
                    type="button"
                    onClick={() => setSelectedId(element.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3 py-2 text-left text-sm transition ${
                      isSelected
                        ? "border-[var(--accent-strong)] bg-[var(--accent)]/10 text-[var(--foreground)]"
                        : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    <span className="truncate">{label}</span>
                    <span className="text-xs uppercase">{element.type}</span>
                  </button>
                );
              })}
              {elements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--line-strong)] px-3 py-4 text-sm text-[var(--muted)]">
                  Todavia no hay elementos superpuestos.
                </div>
              ) : null}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button type="button" variant="secondary" onClick={() => moveSelected(-1)} disabled={!selectedElement}>
                <ChevronDown className="h-4 w-4" />
                Bajar
              </Button>
              <Button type="button" variant="secondary" onClick={() => moveSelected(1)} disabled={!selectedElement}>
                <ChevronUp className="h-4 w-4" />
                Subir
              </Button>
              <Button type="button" variant="secondary" onClick={duplicateSelectedElement} disabled={!selectedElement}>
                <Copy className="h-4 w-4" />
                Duplicar
              </Button>
              <Button type="button" variant="ghost" onClick={deleteSelectedElement} disabled={!selectedElement}>
                <Trash2 className="h-4 w-4" />
                Eliminar
              </Button>
            </div>
          </div>

          <div className={panelClassName}>
            <div className="text-sm font-semibold">Inspector</div>

            {!selectedElement ? (
              <div className="mt-3 rounded-2xl border border-dashed border-[var(--line-strong)] px-3 py-4 text-sm text-[var(--muted)]">
                Selecciona una capa para editar sus propiedades.
              </div>
            ) : null}

            {selectedElement ? (
              <div className="mt-3 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <InspectorField label="Posicion X">
                    <input
                      type="number"
                      value={Math.round(selectedElement.x)}
                      onChange={(event) =>
                        updateElement({
                          ...selectedElement,
                          x: numberOrFallback(event.target.value, selectedElement.x),
                        })
                      }
                      className={inputClassName}
                    />
                  </InspectorField>
                  <InspectorField label="Posicion Y">
                    <input
                      type="number"
                      value={Math.round(selectedElement.y)}
                      onChange={(event) =>
                        updateElement({
                          ...selectedElement,
                          y: numberOrFallback(event.target.value, selectedElement.y),
                        })
                      }
                      className={inputClassName}
                    />
                  </InspectorField>
                  <InspectorField label="Rotacion">
                    <input
                      type="number"
                      value={Math.round(selectedElement.rotation)}
                      onChange={(event) =>
                        updateElement({
                          ...selectedElement,
                          rotation: numberOrFallback(event.target.value, selectedElement.rotation),
                        })
                      }
                      className={inputClassName}
                    />
                  </InspectorField>
                  <InspectorField label="Opacidad">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Math.round(selectedElement.opacity * 100)}
                      onChange={(event) =>
                        updateElement({
                          ...selectedElement,
                          opacity: clampOpacity(numberOrFallback(event.target.value, selectedElement.opacity * 100) / 100),
                        })
                      }
                      className="mt-3 w-full accent-[var(--accent-strong)]"
                    />
                  </InspectorField>
                </div>

                {selectedElement.type === "text" ? (
                  <>
                    <InspectorField label="Contenido">
                      <textarea
                        value={selectedElement.text}
                        onChange={(event) => updateElement({ ...selectedElement, text: event.target.value })}
                        rows={4}
                        className={inputClassName}
                      />
                    </InspectorField>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InspectorField label="Fuente">
                        <select
                          value={selectedElement.fontFamily}
                          onChange={(event) => updateElement({ ...selectedElement, fontFamily: event.target.value })}
                          className={inputClassName}
                        >
                          {FONT_OPTIONS.map((font) => (
                            <option key={font.family} value={font.family}>
                              {font.label}
                            </option>
                          ))}
                        </select>
                      </InspectorField>
                      <InspectorField label="Tamano">
                        <input
                          type="number"
                          min={12}
                          max={220}
                          value={selectedElement.fontSize}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              fontSize: Math.max(12, numberOrFallback(event.target.value, selectedElement.fontSize)),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Color texto">
                        <input
                          type="color"
                          value={selectedElement.fill}
                          onChange={(event) => updateElement({ ...selectedElement, fill: event.target.value })}
                          className={colorInputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Alineacion">
                        <select
                          value={selectedElement.align}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              align: event.target.value as TextAlign,
                            })
                          }
                          className={inputClassName}
                        >
                          <option value="left">Izquierda</option>
                          <option value="center">Centro</option>
                          <option value="right">Derecha</option>
                        </select>
                      </InspectorField>
                      <InspectorField label="Estilo">
                        <select
                          value={selectedElement.fontStyle}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              fontStyle: event.target.value as TextStyle,
                            })
                          }
                          className={inputClassName}
                        >
                          <option value="normal">Normal</option>
                          <option value="bold">Negrita</option>
                          <option value="italic">Cursiva</option>
                          <option value="bold italic">Negrita cursiva</option>
                        </select>
                      </InspectorField>
                      <InspectorField label="Decoracion">
                        <select
                          value={selectedElement.textDecoration}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              textDecoration: event.target.value as TextDecoration,
                            })
                          }
                          className={inputClassName}
                        >
                          <option value="">Sin decoracion</option>
                          <option value="underline">Subrayado</option>
                          <option value="line-through">Tachado</option>
                        </select>
                      </InspectorField>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InspectorField label="Borde color">
                        <input
                          type="color"
                          value={selectedElement.stroke}
                          onChange={(event) => updateElement({ ...selectedElement, stroke: event.target.value })}
                          className={colorInputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Borde grosor">
                        <input
                          type="number"
                          min={0}
                          max={20}
                          step={0.5}
                          value={selectedElement.strokeWidth}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              strokeWidth: Math.max(0, numberOrFallback(event.target.value, selectedElement.strokeWidth)),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Interlineado">
                        <input
                          type="number"
                          min={0.8}
                          max={2.5}
                          step={0.05}
                          value={selectedElement.lineHeight}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              lineHeight: Math.max(0.8, numberOrFallback(event.target.value, selectedElement.lineHeight)),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Espaciado letras">
                        <input
                          type="number"
                          min={-2}
                          max={20}
                          step={0.2}
                          value={selectedElement.letterSpacing}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              letterSpacing: numberOrFallback(event.target.value, selectedElement.letterSpacing),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InspectorField label="Sombra color">
                        <input
                          type="color"
                          value={selectedElement.shadowColor}
                          onChange={(event) => updateElement({ ...selectedElement, shadowColor: event.target.value })}
                          className={colorInputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Sombra blur">
                        <input
                          type="number"
                          min={0}
                          max={60}
                          value={selectedElement.shadowBlur}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              shadowBlur: Math.max(0, numberOrFallback(event.target.value, selectedElement.shadowBlur)),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Sombra offset X">
                        <input
                          type="number"
                          min={-40}
                          max={40}
                          value={selectedElement.shadowOffsetX}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              shadowOffsetX: numberOrFallback(event.target.value, selectedElement.shadowOffsetX),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Sombra offset Y">
                        <input
                          type="number"
                          min={-40}
                          max={40}
                          value={selectedElement.shadowOffsetY}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              shadowOffsetY: numberOrFallback(event.target.value, selectedElement.shadowOffsetY),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                    </div>
                  </>
                ) : null}

                {selectedElement.type === "image" ? (
                  <>
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--muted)]">
                      {selectedElement.name}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InspectorField label="Anchura">
                        <input
                          type="number"
                          min={40}
                          value={Math.round(selectedElement.width)}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              width: Math.max(40, numberOrFallback(event.target.value, selectedElement.width)),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                      <InspectorField label="Altura">
                        <input
                          type="number"
                          min={40}
                          value={Math.round(selectedElement.height)}
                          onChange={(event) =>
                            updateElement({
                              ...selectedElement,
                              height: Math.max(40, numberOrFallback(event.target.value, selectedElement.height)),
                            })
                          }
                          className={inputClassName}
                        />
                      </InspectorField>
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
