"use client";
// Construido a partir de: la entrada que crece a medida que llegan los expertos (cada prompt nuevo se pone delante de los anteriores) y el promedio en las cuatro áreas tras cada llegada (paper, sección 3.4 y figura 3a; tabla 2).

import { defineClip } from "@/app/components/blog/clips/clip-def";
import { Box, Dot, Label, Path } from "@/app/components/blog/clips/draw";
import { sec } from "@/app/components/blog/clips/timing";

// Layout: on the left (x=60–420), the input as a column read top to bottom: the question at
// the bottom (y=470–534) and each expert's prompt stacked on top as it arrives (pitch 76),
// so the newest sits first, as in the paper. On the right (x=500–1220), the four-area
// average after each arrival: stage k at x=560+150k, value v at y=560−(v−50)·20. A dashed
// line marks merging the experts into the weights (MOPD, 67,79).
const COL = { x: 60, w: 360, h: 64, pitch: 76, qy: 470 };
const stripY = (k: number) => COL.qy - (k + 1) * COL.pitch;
const ARRIVALS = ["instrucciones", "ciencia", "código", "matemáticas"];
const AVG = [50.41, 60.99, 61.67, 63.67, 67.83];
const AVG_TEXT = ["50,41", "60,99", "61,67", "63,67", "67,83"];
const PX = (k: number) => 560 + 150 * k;
const PY = (v: number) => 560 - (v - 50) * 20;

const T = {
  start: -sec(0.5),
  arrive: (k: number) => sec(2.5) + k * sec(2.6),
  mopd: sec(13.5),
};

function Scene() {
  return (
    <>
      <Label x={COL.x} y={60} tone="slate" weight={600} at={T.start}>entrada</Label>
      <Box x={COL.x} y={COL.qy} w={COL.w} h={COL.h} r={10} fill="ink" stroke="ink" at={T.start} />
      <Label x={COL.x + COL.w / 2} y={COL.qy + COL.h / 2} anchor="middle" mono at={T.start}>pregunta</Label>
      <Label x={COL.x} y={600} tone="slate" weight={600} at={T.start}>modelo base:</Label>
      <Label x={COL.x} y={645} tone="slate" weight={600} at={T.start}>no cambia</Label>

      {/* Each expert's prompt arrives and goes in front of the earlier ones; nothing else moves. */}
      {ARRIVALS.map((name, k) => (
        <g key={name}>
          <Box x={COL.x} y={stripY(k)} w={COL.w} h={COL.h} r={10} fill="navy" at={T.arrive(k)} />
          <Label x={COL.x + 24} y={stripY(k) + COL.h / 2} tone="white" at={T.arrive(k)}>{name}</Label>
        </g>
      ))}

      {/* The average over the four areas. */}
      <Label x={500} y={60} weight={800} at={T.start}>Promedio en 4 áreas</Label>
      <Path d={`M 500 ${PY(50)} H 1220`} stroke="ink" at={T.start} dur={sec(0.6)} />
      <Path d={`M 500 ${PY(67.79)} H 1220`} stroke="muted" dashed at={T.mopd} />
      <Label x={500} y={PY(67.79) - 40} tone="slate" weight={600} at={T.mopd}>fusión en los pesos · 67,79</Label>

      {AVG.map((v, k) => (
        <g key={k}>
          {k > 0 ? <Path d={`M ${PX(k - 1)} ${PY(AVG[k - 1])} L ${PX(k)} ${PY(v)}`} stroke="navy" weight="bold" at={T.arrive(k - 1)} dur={sec(0.6)} /> : null}
          <Dot x={PX(k)} y={PY(v)} r={12} fill={k === 4 ? "accent" : "navy"} at={k === 0 ? T.start : T.arrive(k - 1) + sec(0.5)} />
          <Label x={k === 0 ? PX(0) - 24 : PX(k)} y={k === 0 ? PY(v) - 30 : k >= 3 ? PY(v) + 50 : PY(v) - 40} anchor={k === 0 ? "end" : "middle"} mono at={k === 0 ? T.start : T.arrive(k - 1) + sec(0.5)}>{AVG_TEXT[k]}</Label>
          <Label x={PX(k)} y={600} anchor="middle" mono tone="slate" at={T.start}>{k}</Label>
        </g>
      ))}
      <Label x={860} y={645} anchor="middle" tone="slate" weight={600} at={T.start}>expertos sumados</Label>
    </>
  );
}

export default defineClip({
  id: "clip-2",
  title: "Sumar expertos sin reentrenar",
  durationInFrames: sec(19),
  captions: [
    { from: 0, to: sec(2.5), text: "El modelo base solo: 50,41 de promedio en cuatro áreas." },
    { from: sec(2.5), to: sec(5.1), text: "Llega el experto en instrucciones: su prompt va delante. 60,99." },
    { from: sec(5.1), to: sec(10.3), text: "Ciencia y código: 61,67 y 63,67. Lo anterior no se reentrena." },
    { from: sec(10.3), to: sec(13.5), text: "Con matemáticas, los cuatro juntos llegan a 67,83." },
    { from: sec(13.5), to: sec(19), text: "Igual que fusionar los expertos en los pesos (MOPD): 67,79." },
  ],
  Scene,
});
