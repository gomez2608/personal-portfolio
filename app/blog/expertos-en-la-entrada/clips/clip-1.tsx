"use client";
// Construido a partir de: la entrada del modelo base congelado, con el soft prompt de 256 vectores delante de la pregunta, destilado a partir de las respuestas verificadas de un experto (paper, figura 2a, sección 2.1; tabla 1, fila de DeepSWE).

import { defineClip } from "@/app/components/blog/clips/clip-def";
import { Box, Dot, Label, Path } from "@/app/components/blog/clips/draw";
import { Highlight, Node } from "@/app/components/blog/clips/primitives";
import { sec } from "@/app/components/blog/clips/timing";

// Layout: the expert (top left, centre 230,130) and the frozen base model (right, centre
// 1050,360). Between them, the model's input as a strip at y=330–390: 16 cells standing for
// the 256 learned vectors (x=60–572) and then the question (x=600–800). Under it, the
// scores on SWE-bench Verified in three columns (x=60, 460, 860; labels y=555, values y=612).
const CELLS = 16;
const CELL = { x: 60, y: 330, w: 26, h: 60, pitch: 32 };
const Q = { x: 600, w: 200 };
const SCORES = [
  { x: 60, label: "base sola", value: "24,9 %" },
  { x: 460, label: "experto", value: "44,05 %" },
  { x: 860, label: "base + prompt", value: "45,65 %" },
];

const T = {
  start: -sec(0.5),
  expert: sec(3),
  flow: sec(3.6),
  cell: (i: number) => sec(4.2) + i * sec(0.22),
  base: sec(8),
  teacher: sec(10),
  result: sec(12.5),
};

function ResultColumn() {
  const s = SCORES[2];
  return (
    <>
      <Box x={s.x - 20} y={515} w={380} h={140} r={14} fill="ink" stroke="line" at={T.result} />
      <Label x={s.x} y={555} tone="slate" weight={600} at={T.result}>{s.label}</Label>
      <Label x={s.x} y={612} size={48} weight={800} at={T.result}>{s.value}</Label>
    </>
  );
}

function Scene() {
  return (
    <>
      {/* The frozen base model and its input. */}
      <Node x={1050} y={360} w={320} h={140} label="Modelo base" sub="congelado" appearAt={T.start} />
      {Array.from({ length: CELLS }, (_, i) => (
        <Box key={`e-${i}`} x={CELL.x + i * CELL.pitch} y={CELL.y} w={CELL.w} h={CELL.h} r={6} fill="line" at={T.start} />
      ))}
      <Box x={Q.x} y={CELL.y} w={Q.w} h={CELL.h} r={10} fill="ink" stroke="ink" at={T.start} />
      <Label x={Q.x + Q.w / 2} y={CELL.y + CELL.h / 2} anchor="middle" mono at={T.start}>pregunta</Label>
      <Path d={`M ${Q.x + Q.w + 6} 360 H 884`} stroke="ink" at={T.start} />
      <Label x={CELL.x} y={440} tone="slate" weight={600} at={T.start}>256 vectores, lo único que se entrena</Label>

      {/* The expert's verified answers train the vectors, one after another. */}
      <Node x={230} y={130} w={340} h={120} label="Experto" sub="tras refuerzo" tone="navy" appearAt={T.expert} />
      <Path d="M 230 192 V 318" stroke="navy" weight="bold" at={T.flow} dur={sec(0.6)} />
      <Label x={262} y={255} tone="slate" weight={600} at={T.flow}>sus respuestas correctas</Label>
      {Array.from({ length: CELLS }, (_, i) => (
        <Box key={`l-${i}`} x={CELL.x + i * CELL.pitch} y={CELL.y} w={CELL.w} h={CELL.h} r={6} fill="navy" at={T.cell(i)} dur={sec(0.3)} />
      ))}
      <Dot x={230} y={318} r={10} fill="accent" at={T.flow} />

      {/* Scores on SWE-bench Verified. */}
      <Label x={SCORES[0].x} y={555} tone="slate" weight={600} at={T.base}>{SCORES[0].label}</Label>
      <Label x={SCORES[0].x} y={612} size={48} weight={800} at={T.base}>{SCORES[0].value}</Label>
      <Label x={SCORES[1].x} y={555} tone="slate" weight={600} at={T.teacher}>{SCORES[1].label}</Label>
      <Label x={SCORES[1].x} y={612} size={48} weight={800} at={T.teacher}>{SCORES[1].value}</Label>
      <Highlight from={T.result + sec(0.5)}>
        <ResultColumn />
      </Highlight>
    </>
  );
}

export default defineClip({
  id: "clip-1",
  title: "La idea general",
  durationInFrames: sec(17),
  captions: [
    { from: 0, to: sec(3), text: "Un modelo base congelado y, delante de la pregunta, 256 vectores." },
    { from: sec(3), to: sec(8), text: "Solo se entrenan esos vectores, con respuestas correctas del experto." },
    { from: sec(8), to: sec(12.5), text: "La base sola resuelve 24,9 % de las tareas; el experto, 44,05 %." },
    { from: sec(12.5), to: sec(17), text: "Con esos vectores delante, la misma base llega a 45,65 %." },
  ],
  Scene,
});
