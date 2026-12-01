"use client";
// Construido a partir de: la pregunta de ARC que sigue el paper por dentro de la tabla (cada opción contra su hecho mejor apoyado) y la prueba de borrar una línea escrita (paper, figura 3, sección 3.5; sección 5.1, tabla 5).

import { defineClip } from "@/app/components/blog/clips/clip-def";
import { Box, Fade, Label, Path } from "@/app/components/blog/clips/draw";
import { Highlight } from "@/app/components/blog/clips/primitives";
import { sec } from "@/app/components/blog/clips/timing";

// Layout: the question on top (y=40–120). Four rows below (centres y=195–465, pitch 90),
// one per answer option: the option on the left (x=60–440), the written fact it matches
// best in the middle (x=480–1010, mono) and that fact's support on the right (ends x=1200).
// At the bottom (y=540–660), what happens when one written line is deleted.
// The facts are short Spanish versions of the ones the paper names (figure 3); the paper
// gives 70 for hollow bones and 13 to 22 for the best facts of the three wrong options.
const OPT = { x: 60, w: 380, h: 70 };
const FACT_X = 480;
const rowY = (i: number) => 195 + i * 90;
const ROWS = [
  { option: "patas más grandes", fact: "patas palmeadas → nadan", support: "≤ 22" },
  { option: "ojos más grandes", fact: "ojos de búho → noche", support: "≤ 22" },
  { option: "picos más largos", fact: "pico de ave → comida", support: "≤ 22" },
  { option: "huesos huecos", fact: "huesos huecos → vuelan", support: "70" },
];

const T = {
  start: -sec(0.5),
  options: (i: number) => sec(2) + i * sec(0.4),
  match: (i: number) => sec(4.5) + i * sec(1.2),
  pick: sec(10),
  edit: sec(12.5),
  compare: sec(14.5),
};

function Option({ i }: { i: number }) {
  const y = rowY(i);
  return (
    <>
      <Box x={OPT.x} y={y - OPT.h / 2} w={OPT.w} h={OPT.h} r={10} fill="ink" stroke="line" at={T.options(i)} />
      <Label x={OPT.x + 24} y={y} at={T.options(i)}>{ROWS[i].option}</Label>
    </>
  );
}

function Match({ i }: { i: number }) {
  const y = rowY(i);
  return (
    <>
      <Path d={`M ${OPT.x + OPT.w} ${y} H ${FACT_X - 12}`} stroke="muted" at={T.match(i)} dur={sec(0.4)} />
      <Label x={FACT_X} y={y} mono at={T.match(i) + sec(0.3)}>{ROWS[i].fact}</Label>
      <Label x={1200} y={y} anchor="end" mono tone={i === 3 ? "navy" : "slate"} at={T.match(i) + sec(0.7)}>{ROWS[i].support}</Label>
    </>
  );
}

function Scene() {
  return (
    <>
      <Box x={60} y={40} w={1160} h={80} r={14} fill="fog" stroke="line" at={T.start} />
      <Label x={90} y={80} at={T.start}>¿Qué adaptación ayuda a volar a un ave?</Label>
      <Label x={1200} y={80} anchor="end" tone="slate" weight={600} at={T.match(0)}>apoyo</Label>

      {/* The three wrong options fade once the answer is clear. */}
      <Fade from={T.pick} to={0.4}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Option i={i} />
            <Match i={i} />
          </g>
        ))}
      </Fade>

      {/* The answer and the one line it comes from. */}
      <Highlight from={T.pick}>
        <Option i={3} />
      </Highlight>
      <Match i={3} />

      {/* Deleting one written line. */}
      <Box x={60} y={540} w={1160} h={130} r={14} fill="ink" stroke="line" at={T.edit} />
      <Label x={90} y={578} tone="slate" weight={600} at={T.edit}>Borras una línea: cambian, en promedio,</Label>
      <Label x={90} y={630} weight={800} at={T.edit + sec(0.5)}>0,9 respuestas de 3.530</Label>
      <Label x={1190} y={630} anchor="end" mono tone="slate" at={T.compare}>Transformer: 4,8</Label>
    </>
  );
}

export default defineClip({
  id: "clip-2",
  title: "Cada respuesta sale de una línea",
  durationInFrames: sec(19),
  captions: [
    { from: 0, to: sec(4.5), text: "Una pregunta real de la prueba, con cuatro opciones." },
    { from: sec(4.5), to: sec(10), text: "Cada opción busca el hecho escrito que más la apoya." },
    { from: sec(10), to: sec(12.5), text: "«Huesos huecos» gana con 70: la respuesta sale de esa línea." },
    { from: sec(12.5), to: sec(14.5), text: "Si borras una línea de la tabla, cambia menos de una respuesta." },
    { from: sec(14.5), to: sec(19), text: "En un Transformer escrito por la misma IA, cambian 4,8." },
  ],
  Scene,
});
