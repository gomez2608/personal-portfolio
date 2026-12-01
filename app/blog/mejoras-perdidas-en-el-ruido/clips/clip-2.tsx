"use client";
// Construido a partir de: la ganancia medida dentro del ciclo frente a la misma ganancia re-evaluada, ronda a ronda (paper, sección 5.3 y figura 5).

import { defineClip } from "@/app/components/blog/clips/clip-def";
import { Box, Dot, Label, Path } from "@/app/components/blog/clips/draw";
import { sec } from "@/app/components/blog/clips/timing";

// Layout: a chart on the left (x=120–880): 8 rounds along x (90 px apart, from x=160),
// points gained along y (zero at y=430, 28 px per point; +9 at y=178). Two curves: the
// score the loop saw (navy) and the same versions measured again (muted). Between them, one
// fog bar per round: the luck. Endpoint labels on the right (x=920–1220).
// The shape of both curves is ILLUSTRATIVE (the post says so); the end values sit inside the
// ranges the paper reports (in the loop +6.9 to +9.0; measured again +0.4 to −3.2).
const X = (r: number) => 160 + r * 90;
const Y0 = 430;
const Y = (pp: number) => Y0 - pp * 28;
const LOOP = [0, 1.6, 2.9, 4.1, 5.0, 6.2, 7.1, 8.1, 9.0];
const AGAIN = [0, 0.4, -0.3, 0.2, -0.8, -0.4, -1.2, -0.9, -1.6];
const line = (vals: number[]) => vals.map((v, r) => `${r === 0 ? "M" : "L"} ${X(r)} ${Y(v)}`).join(" ");

const T = {
  start: -sec(0.5),
  loop: sec(3),
  again: sec(8),
  luck: (r: number) => sec(12) + r * sec(0.2),
  labels: sec(13),
};

function Scene() {
  return (
    <>
      <Label x={60} y={60} weight={800} at={T.start}>Puntos ganados, ronda a ronda</Label>

      {/* Axes: the zero line and the rounds. */}
      <Path d={`M 120 ${Y0} H 880`} stroke="ink" at={T.start} dur={sec(0.6)} />
      <Label x={100} y={Y0} anchor="end" mono tone="slate" at={T.start}>0</Label>
      <Label x={X(8)} y={Y0 + 190} anchor="end" tone="slate" weight={600} at={T.start}>rondas →</Label>

      {/* The luck: the gap between what the loop saw and what was there. */}
      {LOOP.slice(1).map((v, k) => (
        <Box key={k} x={X(k + 1) - 12} y={Y(v)} w={24} h={Y(AGAIN[k + 1]) - Y(v)} r={6} fill="fog" stroke="line" at={T.luck(k)} />
      ))}

      {/* What the loop saw. */}
      <Path d={line(LOOP)} stroke="navy" weight="bold" at={T.loop} dur={sec(4)} />
      {LOOP.map((v, r) => (
        <Dot key={r} x={X(r)} y={Y(v)} r={9} fill="navy" at={T.loop + r * sec(0.45)} />
      ))}

      {/* The same versions, measured again. */}
      <Path d={line(AGAIN)} stroke="muted" weight="bold" at={T.again} dur={sec(3)} />
      {AGAIN.map((v, r) => (
        <Dot key={r} x={X(r)} y={Y(v)} r={9} fill="muted" at={T.again + r * sec(0.33)} />
      ))}

      {/* End values. */}
      <Label x={920} y={Y(9) - 4} tone="navy" at={T.loop + sec(3.8)}>en el ciclo</Label>
      <Label x={920} y={Y(9) + 42} mono tone="navy" at={T.loop + sec(3.8)}>+6,9 a +9,0</Label>
      <Label x={920} y={Y(-1.6) - 4} tone="slate" at={T.again + sec(2.8)}>medido de nuevo</Label>
      <Label x={920} y={Y(-1.6) + 42} mono tone="slate" at={T.again + sec(2.8)}>+0,4 a −3,2</Label>
      <Label x={920} y={Y(3.7)} weight={800} at={T.labels}>suerte</Label>
    </>
  );
}

export default defineClip({
  id: "clip-2",
  title: "Por qué el puntaje sube y el agente no mejora",
  durationInFrames: sec(18),
  captions: [
    { from: 0, to: sec(3), text: "Cada ronda acepta el cambio que mejor puntuó en una sola prueba." },
    { from: sec(3), to: sec(8), text: "Medido dentro del ciclo, el puntaje sube: hasta 9 puntos." },
    { from: sec(8), to: sec(12), text: "Las mismas versiones, probadas 8 veces por tarea, casi no mejoran." },
    { from: sec(12), to: sec(18), text: "Esa diferencia es suerte: guardó las pruebas que salieron altas." },
  ],
  Scene,
});
