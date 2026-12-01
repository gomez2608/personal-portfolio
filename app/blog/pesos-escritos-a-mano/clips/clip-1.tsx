"use client";
// Construido a partir de: los dos tipos de modelo que escribe la misma IA, una red densa (Transformer) y una tabla dispersa de hechos, con sus parámetros y su acierto en ARC (paper, figura 2, tabla 1, tabla 3 y apéndice A).

import { defineClip } from "@/app/components/blog/clips/clip-def";
import { Box, Fade, Label } from "@/app/components/blog/clips/draw";
import { Highlight } from "@/app/components/blog/clips/primitives";
import { sec } from "@/app/components/blog/clips/timing";

// Layout: a line on top (y=60) with what the writer gets. Two panels below.
// Left (x=60–600): the dense network, a 12×6 grid of weight cells that all fill in (every
// number is used). Right (x=680–1220): the table the writer designs, one written fact per
// row. Under each panel (y=560, 615): its size and its accuracy on ARC.
// The facts in the rows are short Spanish versions of the kind of facts the paper shows
// (figure 3); the real table has 4,288 rows.
const LEFT = { x: 60, w: 540 };
const RIGHT = { x: 680, w: 540 };
const GRID = { cols: 12, rows: 6, cell: 36, pitch: 45, y: 200 };
const FACTS = [
  "huesos huecos → vuelan",
  "patas palmeadas → nadan",
  "ojos de búho → noche",
  "imán → atrae hierro",
  "planta → luz del sol",
];
const ROW = { y: 200, h: 44, pitch: 54 };

const T = {
  start: -sec(0.5),
  dense: sec(2.5),
  cell: (i: number) => sec(2.5) + i * sec(0.045),
  denseScore: sec(6.5),
  table: sec(8),
  row: (i: number) => sec(8) + i * sec(0.5),
  tableScore: sec(11),
  fadeDense: sec(13),
  pick: sec(13),
};

function DenseGrid() {
  const cells = [];
  for (let r = 0; r < GRID.rows; r++) {
    for (let c = 0; c < GRID.cols; c++) {
      const i = r * GRID.cols + c;
      cells.push(
        <Box key={i} x={LEFT.x + c * GRID.pitch} y={GRID.y + r * GRID.pitch} w={GRID.cell} h={GRID.cell} r={6} fill={i % 3 === 0 ? "muted" : "line"} at={T.cell(i)} dur={sec(0.2)} />,
      );
    }
  }
  return <>{cells}</>;
}

function FactTable() {
  return (
    <>
      <Box x={RIGHT.x} y={ROW.y - 20} w={RIGHT.w} h={ROW.pitch * FACTS.length + 26} r={14} fill="ink" stroke="line" at={T.table} />
      {FACTS.map((f, i) => (
        <Label key={i} x={RIGHT.x + 24} y={ROW.y + 10 + i * ROW.pitch} mono at={T.row(i)}>{f}</Label>
      ))}
    </>
  );
}

function Scene() {
  return (
    <>
      <Label x={60} y={60} weight={800} at={T.start}>10 preguntas de ejemplo, sin entrenamiento</Label>

      <Label x={LEFT.x} y={145} tone="slate" weight={600} at={T.dense}>Transformer escrito</Label>
      <Fade from={T.fadeDense} to={0.45}>
        <DenseGrid />
        <Label x={LEFT.x} y={545} mono at={T.denseScore}>1.720 M parámetros</Label>
        <Label x={LEFT.x} y={605} tone="slate" at={T.denseScore}>acierta 48,7 %</Label>
      </Fade>

      <Label x={RIGHT.x} y={145} tone="slate" weight={600} at={T.table}>Tabla que diseña la IA</Label>
      <Highlight from={T.pick}>
        <FactTable />
      </Highlight>
      <Label x={RIGHT.x} y={545} mono at={T.tableScore}>0,94 M parámetros</Label>
      <Label x={RIGHT.x} y={605} tone="navy" weight={800} at={T.tableScore}>acierta 50,8 %</Label>
    </>
  );
}

export default defineClip({
  id: "clip-1",
  title: "La idea general",
  durationInFrames: sec(17),
  captions: [
    { from: 0, to: sec(2.5), text: "Una IA recibe 10 preguntas de ciencia y debe escribir otra red." },
    { from: sec(2.5), to: sec(8), text: "En un Transformer: 1.720 millones de números y 48,7 % de acierto." },
    { from: sec(8), to: sec(13), text: "Libre de elegir, escribe una tabla: un hecho por fila." },
    { from: sec(13), to: sec(17), text: "Unas 1.800 veces más chica, y acierta más: 50,8 %." },
  ],
  Scene,
});
