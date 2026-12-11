"use client";
// Construido a partir de: cuatro cambios candidatos puntuados contra el artefacto actual con una evaluación ruidosa, donde el peor saca el puntaje más alto (paper, figura 1a; sección 5.2 y tabla 1).

import { defineClip } from "@/app/components/blog/clips/clip-def";
import { Box, Dot, Label, Path } from "@/app/components/blog/clips/draw";
import { Highlight } from "@/app/components/blog/clips/primitives";
import { sec } from "@/app/components/blog/clips/timing";

// Layout: one row per candidate change (centres y=190, 320, 450, 580). On the left, the
// candidate as a card (x=60–340). On the right, a score axis from 40 to 60 points
// (x=420–1220, 40 px per point) with the current version at 50 (dashed line, x=820).
// Each row shows the score of its single test (a dot and its number) and, later, the real
// quality (a navy tick with its number under it) inside the band the noise can reach.
// ILLUSTRATIVE numbers (the post says so).
const CARD = { x: 60, w: 280, h: 110 };
const AXIS = { x0: 420, x1: 1220, top: 110, bottom: 650 };
const sx = (s: number) => AXIS.x0 + (s - 40) * 40;
const NOISE = 6; // half-width of the band, in points

const ROWS = [
  { name: "cambio A", y: 190, measured: 47, real: 54, verdict: "descartado" },
  { name: "cambio B", y: 320, measured: 50, real: 52, verdict: "" },
  { name: "cambio C", y: 450, measured: 52, real: 49, verdict: "" },
  { name: "cambio D", y: 580, measured: 57, real: 46, verdict: "aceptado" },
];

const T = {
  start: -sec(0.5),
  test: (i: number) => sec(3) + i * sec(0.8),
  accept: sec(7),
  reveal: sec(10.5),
  realTick: (i: number) => sec(11) + i * sec(0.4),
  done: sec(14),
};

function Card({ name, y, verdict }: { name: string; y: number; verdict: string }) {
  return (
    <>
      <Box x={CARD.x} y={y - CARD.h / 2} w={CARD.w} h={CARD.h} r={14} fill="ink" stroke="line" at={T.start} />
      <Label x={CARD.x + 30} y={verdict ? y - 20 : y} at={T.start}>{name}</Label>
      {verdict ? <Label x={CARD.x + 30} y={y + 24} tone="slate" mono at={T.accept}>{verdict}</Label> : null}
    </>
  );
}

function Scene() {
  return (
    <>
      {/* Legend: a dot is one test, a navy tick the real quality. */}
      <Dot x={74} y={60} r={14} fill="muted" at={T.test(0)} />
      <Label x={100} y={60} tone="slate" weight={600} at={T.test(0)}>una prueba</Label>
      <Box x={326} y={36} w={8} h={48} r={6} fill="navy" at={T.reveal} />
      <Label x={350} y={60} tone="slate" weight={600} at={T.reveal}>calidad real</Label>

      {/* The current version: the score a change has to beat. */}
      <Label x={sx(50)} y={60} anchor="middle" tone="slate" weight={600} at={T.start}>versión actual · 50</Label>
      <Path d={`M ${sx(50)} ${AXIS.top} V ${AXIS.bottom}`} stroke="muted" dashed at={T.start} />

      {/* How far the noise of a single test can move each score (revealed later). */}
      {ROWS.map((r, i) => (
        <Box
          key={`band-${i}`}
          x={sx(r.real - NOISE)}
          y={r.y - 30}
          w={NOISE * 2 * 40}
          h={60}
          r={6}
          fill="fog"
          stroke="line"
          at={T.reveal}
          dur={sec(0.8)}
        />
      ))}

      {/* The candidates; D is the one the loop accepts. */}
      {ROWS.slice(0, 3).map((r) => (
        <Card key={r.name} name={r.name} y={r.y} verdict={r.verdict} />
      ))}
      <Highlight from={T.accept}>
        <Card name={ROWS[3].name} y={ROWS[3].y} verdict={ROWS[3].verdict} />
      </Highlight>

      {/* One test each: the score it got. The number goes on the side away from the
          real-quality tick when the tick sits just to its right (row B), so they never touch. */}
      {ROWS.map((r, i) => {
        const left = r.real > r.measured && r.real - r.measured < 3;
        return (
          <g key={`m-${i}`}>
            <Dot x={sx(r.measured)} y={r.y} r={14} fill="muted" at={T.test(i)} />
            <Label
              x={sx(r.measured) + (left ? -26 : 26)}
              y={r.y}
              anchor={left ? "end" : "start"}
              mono
              tone="slate"
              at={T.test(i)}
            >
              {r.measured}
            </Label>
          </g>
        );
      })}

      {/* The real quality: the average over many tests. */}
      {ROWS.map((r, i) => (
        <g key={`r-${i}`}>
          <Box x={sx(r.real) - 4} y={r.y - 36} w={8} h={72} r={6} fill="navy" at={T.realTick(i)} />
          <Label x={sx(r.real)} y={r.y + 58} anchor="middle" mono tone="navy" at={T.realTick(i)}>{r.real}</Label>
        </g>
      ))}
    </>
  );
}

export default defineClip({
  id: "clip-1",
  title: "La idea general",
  durationInFrames: sec(18),
  captions: [
    { from: 0, to: sec(3), text: "El agente propone 4 cambios a sus instrucciones; la actual saca 50." },
    { from: sec(3), to: sec(7), text: "Cada cambio se prueba una vez. D saca 57, el puntaje más alto." },
    { from: sec(7), to: sec(10.5), text: "El ciclo se queda con D y descarta A, que sacó 47." },
    { from: sec(10.5), to: sec(14), text: "La calidad real (la raya) es otra: A vale 54 y D, 46." },
    { from: sec(14), to: sec(18), text: "El ruido de una prueba es mayor que la mejora: acepta el peor." },
  ],
  Scene,
});
