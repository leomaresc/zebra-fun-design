import type { Doc, LabelElement } from "../types";
import { LABEL_PRESETS, presetDots } from "../types";
import { parseZPL } from "../zpl/parse";

export type TemplateId = "multix";

export interface TemplateMeta {
  id: TemplateId;
  presetId?: string;
  nameKey: "templates.multix";
  bodyKey: "templates.multixBody";
}

export const TEMPLATES: TemplateMeta[] = [
  { id: "multix", presetId: "100x50", nameKey: "templates.multix", bodyKey: "templates.multixBody" },
];

/**
 * Única plantilla: etiqueta Multix (zapato) en formato 100 × 50 mm. Se guarda
 * como código ZPL y se importa con el propio importador, para que el diseño sea
 * exactamente el que se pega en la herramienta.
 */
const MULTIX_ZPL = `^XA^MMT^PW799^LL320^LS0
^FO122,78^GB0,240,4^FS
^FO20,200^GB218,0,4^FS
^FO235,78^GB0,240,4^FS
^FT55,68^A0N,47,56^FH\\^CI28^FDMULTIX^FS^CI27
^FT239,132^A0N,38,30^FH\\^CI28^FDFX5119^FS^CI27
^BY3,2,130^FT515,240^BOa,b,c,d,e,f,g^BEN,,N,N
^FH\\^FD4062065612068^FS
^FO510,240^GB290,15,8^FS
^LRY^FO510,240^GB290,15,8^FS^LRN
^FO515,78^GB0,240,3^FS
^FT540,265^A0N,20,35^FH\\^FD4062065612068^FS
^FT22,132^A0N,28,55^FH\\^FDUS^FS
^FT22,261^A0N,31,45^FH\\^FDCL^FS
^FT135,261^A0N,31,45^FH\\^FDMM^FS
^FT135,131^A0N,27,45^FH\\^FDUK^FS
^FT25,165^A0N,28,38^FH\\^CI28^FD11^FS^CI27
^FT140,165^A0N,28,38^FH\\^CI28^FD10.5^FS^CI27
^FT25,300^A0N,28,38^FH\\^CI28^FD43^FS^CI27
^FT140,300^A0N,28,38^FH\\^CI28^FD280^FS^CI27
^LRY^FO15,30^GB790,0,48^FS^LRN
^PQ1,0,1,Y^XZ`;

export function buildTemplate(id: TemplateId, current: Doc): Partial<Doc> {
  const meta = TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
  const preset = LABEL_PRESETS.find((p) => p.id === meta.presetId) ?? LABEL_PRESETS[0];
  const [w, h] = presetDots(preset, current.dpi);
  const f = current.dpi / 203;
  const s = (n: number) => Math.round(n * f);
  const elements: LabelElement[] = [];
  const push = (el: LabelElement) => {
    el.x = s(el.x);
    el.y = s(el.y);
    if (el.type === "text") {
      el.h = s(el.h);
      el.w = s(el.w);
      if (el.block) el.block = { ...el.block, width: s(el.block.width), spacing: Math.round(el.block.spacing * f) };
    } else if (el.type === "box") {
      el.width = s(el.width);
      el.height = s(el.height);
      el.thickness = s(el.thickness);
    } else if (el.type === "line") {
      el.length = s(el.length);
      el.thickness = Math.max(1, s(el.thickness));
    } else if (el.type === "circle") {
      el.diameter = s(el.diameter);
      el.thickness = Math.max(2, s(el.thickness));
    } else if (el.type === "ellipse") {
      el.width = s(el.width);
      el.height = s(el.height);
      el.thickness = Math.max(2, s(el.thickness));
    } else if (el.type === "diagonal") {
      el.width = s(el.width);
      el.height = s(el.height);
      el.thickness = Math.max(1, s(el.thickness));
    } else if (el.type === "barcode") {
      el.height = s(el.height);
      el.moduleWidth = Math.max(1, Math.min(10, Math.round(el.moduleWidth * f)));
    } else if (el.type === "image") {
      el.width = s(el.width);
      el.height = s(el.height);
    }
    elements.push(el);
  };

  for (const el of parseZPL(MULTIX_ZPL).elements) push(el);

  return {
    name: "Multix",
    widthMm: preset.widthMm,
    heightMm: preset.heightMm,
    widthDots: w,
    heightDots: h,
    elements,
  };
}