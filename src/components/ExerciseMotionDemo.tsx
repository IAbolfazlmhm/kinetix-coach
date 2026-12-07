import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Exercise, Language, MotionPatternId } from '../types/workout';

interface ExerciseMotionDemoProps {
  exercise: Exercise;
  lang: Language;
  compact?: boolean;
}

type Phase = 'start' | 'mid' | 'end';

interface Point {
  x: number;
  y: number;
}

interface Pose {
  head: Point;
  neck: Point;
  shoulder: Point;
  elbow: Point;
  hand: Point;
  hip: Point;
  knee: Point;
  ankle: Point;
  // Optional second limb for alternating or wide fly cues
  elbow2?: Point;
  hand2?: Point;
  // Force direction arrow
  arrowFrom: Point;
  arrowTo: Point;
  // Equipment visual hint
  prop:
    | 'floor'
    | 'flat_bench_barbell'
    | 'flat_bench_db'
    | 'incline_bench'
    | 'seated_machine'
    | 'preacher_pad'
    | 'wrist_pad'
    | 'captains_chair'
    | 'pullup_bar'
    | 'lat_machine'
    | 'row_machine'
    | 'tbar'
    | 'bench_row'
    | 'triceps_machine'
    | 'seated_bench'
    | 'bench_dips'
    | 'back_ext_bench'
    | 'leg_ext_machine'
    | 'lying_curl_machine'
    | 'calf_machine'
    | 'mat';
  activePoint: Point; // Highlights primary working muscle zone
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPoint(p1: Point, p2: Point, t: number): Point {
  return { x: lerp(p1.x, p2.x, t), y: lerp(p1.y, p2.y, t) };
}

function interpolatePose(a: Pose, b: Pose, t: number): Pose {
  return {
    head: lerpPoint(a.head, b.head, t),
    neck: lerpPoint(a.neck, b.neck, t),
    shoulder: lerpPoint(a.shoulder, b.shoulder, t),
    elbow: lerpPoint(a.elbow, b.elbow, t),
    hand: lerpPoint(a.hand, b.hand, t),
    hip: lerpPoint(a.hip, b.hip, t),
    knee: lerpPoint(a.knee, b.knee, t),
    ankle: lerpPoint(a.ankle, b.ankle, t),
    elbow2: a.elbow2 && b.elbow2 ? lerpPoint(a.elbow2, b.elbow2, t) : undefined,
    hand2: a.hand2 && b.hand2 ? lerpPoint(a.hand2, b.hand2, t) : undefined,
    arrowFrom: lerpPoint(a.arrowFrom, b.arrowFrom, t),
    arrowTo: lerpPoint(a.arrowTo, b.arrowTo, t),
    prop: a.prop,
    activePoint: lerpPoint(a.activePoint, b.activePoint, t),
  };
}

/**
 * Tailored biomechanical Start / Peak-Mid keyframes for all 30 prescribed exercises.
 * Coordinates live in a 320×190 athletic viewport with ground at y=164.
 */
const MOTION_KEYFRAMES: Record<MotionPatternId, { start: Pose; mid: Pose }> = {
  pushup: {
    start: {
      head: { x: 238, y: 82 },
      neck: { x: 222, y: 89 },
      shoulder: { x: 214, y: 96 },
      elbow: { x: 214, y: 129 },
      hand: { x: 216, y: 162 },
      hip: { x: 146, y: 118 },
      knee: { x: 102, y: 138 },
      ankle: { x: 64, y: 160 },
      arrowFrom: { x: 256, y: 92 },
      arrowTo: { x: 256, y: 144 },
      prop: 'floor',
      activePoint: { x: 205, y: 103 },
    },
    mid: {
      head: { x: 238, y: 124 },
      neck: { x: 222, y: 130 },
      shoulder: { x: 214, y: 136 },
      elbow: { x: 196, y: 124 },
      hand: { x: 216, y: 162 },
      hip: { x: 146, y: 144 },
      knee: { x: 102, y: 152 },
      ankle: { x: 64, y: 160 },
      arrowFrom: { x: 256, y: 144 },
      arrowTo: { x: 256, y: 92 },
      prop: 'floor',
      activePoint: { x: 205, y: 141 },
    },
  },
  barbell_bench: {
    start: {
      head: { x: 96, y: 108 },
      neck: { x: 112, y: 112 },
      shoulder: { x: 124, y: 112 },
      elbow: { x: 124, y: 78 },
      hand: { x: 124, y: 44 },
      hip: { x: 186, y: 114 },
      knee: { x: 228, y: 122 },
      ankle: { x: 232, y: 162 },
      arrowFrom: { x: 156, y: 48 },
      arrowTo: { x: 156, y: 92 },
      prop: 'flat_bench_barbell',
      activePoint: { x: 136, y: 105 },
    },
    mid: {
      head: { x: 96, y: 108 },
      neck: { x: 112, y: 112 },
      shoulder: { x: 124, y: 112 },
      elbow: { x: 138, y: 132 },
      hand: { x: 136, y: 92 },
      hip: { x: 186, y: 114 },
      knee: { x: 228, y: 122 },
      ankle: { x: 232, y: 162 },
      arrowFrom: { x: 156, y: 92 },
      arrowTo: { x: 156, y: 48 },
      prop: 'flat_bench_barbell',
      activePoint: { x: 136, y: 105 },
    },
  },
  dumbbell_bench: {
    start: {
      head: { x: 96, y: 108 },
      neck: { x: 112, y: 112 },
      shoulder: { x: 124, y: 112 },
      elbow: { x: 126, y: 78 },
      hand: { x: 126, y: 46 },
      hip: { x: 186, y: 114 },
      knee: { x: 228, y: 122 },
      ankle: { x: 232, y: 162 },
      arrowFrom: { x: 156, y: 48 },
      arrowTo: { x: 156, y: 98 },
      prop: 'flat_bench_db',
      activePoint: { x: 136, y: 105 },
    },
    mid: {
      head: { x: 96, y: 108 },
      neck: { x: 112, y: 112 },
      shoulder: { x: 124, y: 112 },
      elbow: { x: 136, y: 134 },
      hand: { x: 136, y: 98 },
      hip: { x: 186, y: 114 },
      knee: { x: 228, y: 122 },
      ankle: { x: 232, y: 162 },
      arrowFrom: { x: 156, y: 98 },
      arrowTo: { x: 156, y: 48 },
      prop: 'flat_bench_db',
      activePoint: { x: 136, y: 105 },
    },
  },
  chest_fly: {
    start: {
      head: { x: 160, y: 48 },
      neck: { x: 160, y: 62 },
      shoulder: { x: 142, y: 72 },
      elbow: { x: 104, y: 82 },
      hand: { x: 84, y: 68 },
      elbow2: { x: 216, y: 82 },
      hand2: { x: 236, y: 68 },
      hip: { x: 160, y: 118 },
      knee: { x: 146, y: 140 },
      ankle: { x: 146, y: 162 },
      arrowFrom: { x: 90, y: 54 },
      arrowTo: { x: 142, y: 54 },
      prop: 'seated_machine',
      activePoint: { x: 160, y: 78 },
    },
    mid: {
      head: { x: 160, y: 48 },
      neck: { x: 160, y: 62 },
      shoulder: { x: 142, y: 72 },
      elbow: { x: 136, y: 84 },
      hand: { x: 152, y: 74 },
      elbow2: { x: 184, y: 84 },
      hand2: { x: 168, y: 74 },
      hip: { x: 160, y: 118 },
      knee: { x: 146, y: 140 },
      ankle: { x: 146, y: 162 },
      arrowFrom: { x: 142, y: 54 },
      arrowTo: { x: 90, y: 54 },
      prop: 'seated_machine',
      activePoint: { x: 160, y: 78 },
    },
  },
  incline_db_press: {
    start: {
      head: { x: 116, y: 68 },
      neck: { x: 128, y: 80 },
      shoulder: { x: 138, y: 88 },
      elbow: { x: 144, y: 58 },
      hand: { x: 144, y: 28 },
      hip: { x: 184, y: 122 },
      knee: { x: 224, y: 124 },
      ankle: { x: 228, y: 162 },
      arrowFrom: { x: 170, y: 34 },
      arrowTo: { x: 170, y: 82 },
      prop: 'incline_bench',
      activePoint: { x: 144, y: 88 },
    },
    mid: {
      head: { x: 116, y: 68 },
      neck: { x: 128, y: 80 },
      shoulder: { x: 138, y: 88 },
      elbow: { x: 146, y: 114 },
      hand: { x: 148, y: 80 },
      hip: { x: 184, y: 122 },
      knee: { x: 224, y: 124 },
      ankle: { x: 228, y: 162 },
      arrowFrom: { x: 170, y: 82 },
      arrowTo: { x: 170, y: 34 },
      prop: 'incline_bench',
      activePoint: { x: 144, y: 88 },
    },
  },
  machine_chest_press: {
    start: {
      head: { x: 124, y: 52 },
      neck: { x: 124, y: 66 },
      shoulder: { x: 128, y: 78 },
      elbow: { x: 114, y: 98 },
      hand: { x: 148, y: 88 },
      hip: { x: 132, y: 124 },
      knee: { x: 176, y: 126 },
      ankle: { x: 178, y: 162 },
      arrowFrom: { x: 158, y: 74 },
      arrowTo: { x: 214, y: 74 },
      prop: 'seated_machine',
      activePoint: { x: 136, y: 86 },
    },
    mid: {
      head: { x: 124, y: 52 },
      neck: { x: 124, y: 66 },
      shoulder: { x: 128, y: 78 },
      elbow: { x: 166, y: 84 },
      hand: { x: 204, y: 82 },
      hip: { x: 132, y: 124 },
      knee: { x: 176, y: 126 },
      ankle: { x: 178, y: 162 },
      arrowFrom: { x: 214, y: 74 },
      arrowTo: { x: 158, y: 74 },
      prop: 'seated_machine',
      activePoint: { x: 136, y: 86 },
    },
  },
  machine_biceps_curl: {
    start: {
      head: { x: 126, y: 52 },
      neck: { x: 126, y: 66 },
      shoulder: { x: 134, y: 76 },
      elbow: { x: 166, y: 98 },
      hand: { x: 206, y: 110 },
      hip: { x: 126, y: 124 },
      knee: { x: 166, y: 128 },
      ankle: { x: 168, y: 162 },
      arrowFrom: { x: 208, y: 102 },
      arrowTo: { x: 178, y: 58 },
      prop: 'preacher_pad',
      activePoint: { x: 152, y: 88 },
    },
    mid: {
      head: { x: 126, y: 52 },
      neck: { x: 126, y: 66 },
      shoulder: { x: 134, y: 76 },
      elbow: { x: 166, y: 98 },
      hand: { x: 156, y: 62 },
      hip: { x: 126, y: 124 },
      knee: { x: 166, y: 128 },
      ankle: { x: 168, y: 162 },
      arrowFrom: { x: 178, y: 58 },
      arrowTo: { x: 208, y: 102 },
      prop: 'preacher_pad',
      activePoint: { x: 152, y: 88 },
    },
  },
  preacher_curl: {
    start: {
      head: { x: 122, y: 54 },
      neck: { x: 128, y: 68 },
      shoulder: { x: 138, y: 78 },
      elbow: { x: 172, y: 104 },
      hand: { x: 210, y: 118 },
      hip: { x: 124, y: 126 },
      knee: { x: 164, y: 130 },
      ankle: { x: 166, y: 162 },
      arrowFrom: { x: 214, y: 108 },
      arrowTo: { x: 184, y: 60 },
      prop: 'preacher_pad',
      activePoint: { x: 158, y: 92 },
    },
    mid: {
      head: { x: 122, y: 54 },
      neck: { x: 128, y: 68 },
      shoulder: { x: 138, y: 78 },
      elbow: { x: 172, y: 104 },
      hand: { x: 162, y: 66 },
      hip: { x: 124, y: 126 },
      knee: { x: 164, y: 130 },
      ankle: { x: 166, y: 162 },
      arrowFrom: { x: 184, y: 60 },
      arrowTo: { x: 214, y: 108 },
      prop: 'preacher_pad',
      activePoint: { x: 158, y: 92 },
    },
  },
  alt_db_curl: {
    start: {
      head: { x: 154, y: 34 },
      neck: { x: 154, y: 48 },
      shoulder: { x: 154, y: 58 },
      elbow: { x: 158, y: 88 },
      hand: { x: 162, y: 118 },
      hip: { x: 154, y: 106 },
      knee: { x: 158, y: 136 },
      ankle: { x: 154, y: 162 },
      arrowFrom: { x: 182, y: 112 },
      arrowTo: { x: 182, y: 64 },
      prop: 'floor',
      activePoint: { x: 158, y: 76 },
    },
    mid: {
      head: { x: 154, y: 34 },
      neck: { x: 154, y: 48 },
      shoulder: { x: 154, y: 58 },
      elbow: { x: 160, y: 88 },
      hand: { x: 174, y: 62 },
      hip: { x: 154, y: 106 },
      knee: { x: 158, y: 136 },
      ankle: { x: 154, y: 162 },
      arrowFrom: { x: 182, y: 64 },
      arrowTo: { x: 182, y: 112 },
      prop: 'floor',
      activePoint: { x: 158, y: 76 },
    },
  },
  wrist_curl: {
    start: {
      head: { x: 120, y: 56 },
      neck: { x: 124, y: 70 },
      shoulder: { x: 134, y: 80 },
      elbow: { x: 156, y: 106 },
      hand: { x: 204, y: 116 },
      hip: { x: 124, y: 126 },
      knee: { x: 164, y: 128 },
      ankle: { x: 164, y: 162 },
      arrowFrom: { x: 214, y: 118 },
      arrowTo: { x: 214, y: 88 },
      prop: 'wrist_pad',
      activePoint: { x: 184, y: 108 },
    },
    mid: {
      head: { x: 120, y: 56 },
      neck: { x: 124, y: 70 },
      shoulder: { x: 134, y: 80 },
      elbow: { x: 156, y: 106 },
      hand: { x: 202, y: 94 },
      hip: { x: 124, y: 126 },
      knee: { x: 164, y: 128 },
      ankle: { x: 164, y: 162 },
      arrowFrom: { x: 214, y: 88 },
      arrowTo: { x: 214, y: 118 },
      prop: 'wrist_pad',
      activePoint: { x: 184, y: 108 },
    },
  },
  captains_chair_knee_raise: {
    start: {
      head: { x: 146, y: 34 },
      neck: { x: 146, y: 48 },
      shoulder: { x: 148, y: 58 },
      elbow: { x: 150, y: 86 },
      hand: { x: 176, y: 84 },
      hip: { x: 148, y: 104 },
      knee: { x: 152, y: 136 },
      ankle: { x: 150, y: 160 },
      arrowFrom: { x: 188, y: 144 },
      arrowTo: { x: 196, y: 94 },
      prop: 'captains_chair',
      activePoint: { x: 150, y: 92 },
    },
    mid: {
      head: { x: 146, y: 34 },
      neck: { x: 146, y: 48 },
      shoulder: { x: 148, y: 58 },
      elbow: { x: 150, y: 86 },
      hand: { x: 176, y: 84 },
      hip: { x: 154, y: 98 },
      knee: { x: 192, y: 90 },
      ankle: { x: 186, y: 122 },
      arrowFrom: { x: 196, y: 94 },
      arrowTo: { x: 188, y: 144 },
      prop: 'captains_chair',
      activePoint: { x: 152, y: 92 },
    },
  },
  pullup: {
    start: {
      head: { x: 160, y: 66 },
      neck: { x: 160, y: 78 },
      shoulder: { x: 160, y: 84 },
      elbow: { x: 160, y: 54 },
      hand: { x: 160, y: 26 },
      hip: { x: 160, y: 124 },
      knee: { x: 160, y: 148 },
      ankle: { x: 154, y: 164 },
      arrowFrom: { x: 204, y: 104 },
      arrowTo: { x: 204, y: 54 },
      prop: 'pullup_bar',
      activePoint: { x: 156, y: 98 },
    },
    mid: {
      head: { x: 160, y: 22 },
      neck: { x: 160, y: 34 },
      shoulder: { x: 160, y: 42 },
      elbow: { x: 146, y: 66 },
      hand: { x: 160, y: 26 },
      hip: { x: 160, y: 84 },
      knee: { x: 162, y: 114 },
      ankle: { x: 156, y: 138 },
      arrowFrom: { x: 204, y: 54 },
      arrowTo: { x: 204, y: 104 },
      prop: 'pullup_bar',
      activePoint: { x: 156, y: 58 },
    },
  },
  lat_pulldown: {
    start: {
      head: { x: 148, y: 68 },
      neck: { x: 148, y: 80 },
      shoulder: { x: 152, y: 86 },
      elbow: { x: 162, y: 56 },
      hand: { x: 168, y: 30 },
      hip: { x: 146, y: 126 },
      knee: { x: 186, y: 126 },
      ankle: { x: 188, y: 162 },
      arrowFrom: { x: 196, y: 34 },
      arrowTo: { x: 196, y: 84 },
      prop: 'lat_machine',
      activePoint: { x: 146, y: 98 },
    },
    mid: {
      head: { x: 144, y: 68 },
      neck: { x: 144, y: 80 },
      shoulder: { x: 148, y: 88 },
      elbow: { x: 150, y: 114 },
      hand: { x: 166, y: 80 },
      hip: { x: 146, y: 126 },
      knee: { x: 186, y: 126 },
      ankle: { x: 188, y: 162 },
      arrowFrom: { x: 196, y: 84 },
      arrowTo: { x: 196, y: 34 },
      prop: 'lat_machine',
      activePoint: { x: 144, y: 98 },
    },
  },
  seated_row_hrow: {
    start: {
      head: { x: 122, y: 56 },
      neck: { x: 126, y: 70 },
      shoulder: { x: 134, y: 80 },
      elbow: { x: 170, y: 86 },
      hand: { x: 206, y: 86 },
      hip: { x: 126, y: 124 },
      knee: { x: 170, y: 128 },
      ankle: { x: 174, y: 162 },
      arrowFrom: { x: 206, y: 68 },
      arrowTo: { x: 142, y: 68 },
      prop: 'row_machine',
      activePoint: { x: 124, y: 90 },
    },
    mid: {
      head: { x: 122, y: 56 },
      neck: { x: 126, y: 70 },
      shoulder: { x: 130, y: 80 },
      elbow: { x: 108, y: 98 },
      hand: { x: 146, y: 94 },
      hip: { x: 126, y: 124 },
      knee: { x: 170, y: 128 },
      ankle: { x: 174, y: 162 },
      arrowFrom: { x: 142, y: 68 },
      arrowTo: { x: 206, y: 68 },
      prop: 'row_machine',
      activePoint: { x: 124, y: 90 },
    },
  },
  tbar_row: {
    start: {
      head: { x: 198, y: 56 },
      neck: { x: 186, y: 66 },
      shoulder: { x: 176, y: 74 },
      elbow: { x: 178, y: 108 },
      hand: { x: 180, y: 136 },
      hip: { x: 126, y: 104 },
      knee: { x: 142, y: 134 },
      ankle: { x: 136, y: 162 },
      arrowFrom: { x: 210, y: 132 },
      arrowTo: { x: 210, y: 88 },
      prop: 'tbar',
      activePoint: { x: 158, y: 86 },
    },
    mid: {
      head: { x: 198, y: 56 },
      neck: { x: 186, y: 66 },
      shoulder: { x: 176, y: 74 },
      elbow: { x: 146, y: 72 },
      hand: { x: 166, y: 98 },
      hip: { x: 126, y: 104 },
      knee: { x: 142, y: 134 },
      ankle: { x: 136, y: 162 },
      arrowFrom: { x: 210, y: 88 },
      arrowTo: { x: 210, y: 132 },
      prop: 'tbar',
      activePoint: { x: 158, y: 86 },
    },
  },
  bent_over_db_row: {
    start: {
      head: { x: 214, y: 78 },
      neck: { x: 198, y: 82 },
      shoulder: { x: 188, y: 86 },
      elbow: { x: 186, y: 120 },
      hand: { x: 186, y: 148 },
      hip: { x: 124, y: 90 },
      knee: { x: 126, y: 128 },
      ankle: { x: 118, y: 162 },
      arrowFrom: { x: 204, y: 142 },
      arrowTo: { x: 160, y: 98 },
      prop: 'bench_row',
      activePoint: { x: 164, y: 88 },
    },
    mid: {
      head: { x: 214, y: 78 },
      neck: { x: 198, y: 82 },
      shoulder: { x: 188, y: 86 },
      elbow: { x: 152, y: 74 },
      hand: { x: 156, y: 106 },
      hip: { x: 124, y: 90 },
      knee: { x: 126, y: 128 },
      ankle: { x: 118, y: 162 },
      arrowFrom: { x: 160, y: 98 },
      arrowTo: { x: 204, y: 142 },
      prop: 'bench_row',
      activePoint: { x: 164, y: 88 },
    },
  },
  machine_triceps_ext: {
    start: {
      head: { x: 126, y: 50 },
      neck: { x: 126, y: 64 },
      shoulder: { x: 132, y: 76 },
      elbow: { x: 158, y: 98 },
      hand: { x: 148, y: 68 },
      hip: { x: 126, y: 124 },
      knee: { x: 168, y: 128 },
      ankle: { x: 170, y: 162 },
      arrowFrom: { x: 174, y: 66 },
      arrowTo: { x: 204, y: 110 },
      prop: 'triceps_machine',
      activePoint: { x: 146, y: 88 },
    },
    mid: {
      head: { x: 126, y: 50 },
      neck: { x: 126, y: 64 },
      shoulder: { x: 132, y: 76 },
      elbow: { x: 158, y: 98 },
      hand: { x: 196, y: 112 },
      hip: { x: 126, y: 124 },
      knee: { x: 168, y: 128 },
      ankle: { x: 170, y: 162 },
      arrowFrom: { x: 204, y: 110 },
      arrowTo: { x: 174, y: 66 },
      prop: 'triceps_machine',
      activePoint: { x: 146, y: 88 },
    },
  },
  overhead_triceps_ext: {
    start: {
      head: { x: 148, y: 66 },
      neck: { x: 148, y: 78 },
      shoulder: { x: 148, y: 88 },
      elbow: { x: 144, y: 52 },
      hand: { x: 126, y: 74 },
      hip: { x: 148, y: 126 },
      knee: { x: 186, y: 128 },
      ankle: { x: 188, y: 162 },
      arrowFrom: { x: 116, y: 72 },
      arrowTo: { x: 144, y: 24 },
      prop: 'seated_bench',
      activePoint: { x: 144, y: 70 },
    },
    mid: {
      head: { x: 148, y: 66 },
      neck: { x: 148, y: 78 },
      shoulder: { x: 148, y: 88 },
      elbow: { x: 146, y: 52 },
      hand: { x: 146, y: 20 },
      hip: { x: 148, y: 126 },
      knee: { x: 186, y: 128 },
      ankle: { x: 188, y: 162 },
      arrowFrom: { x: 144, y: 24 },
      arrowTo: { x: 116, y: 72 },
      prop: 'seated_bench',
      activePoint: { x: 144, y: 70 },
    },
  },
  bench_dips: {
    start: {
      head: { x: 144, y: 50 },
      neck: { x: 144, y: 64 },
      shoulder: { x: 142, y: 74 },
      elbow: { x: 128, y: 94 },
      hand: { x: 118, y: 114 },
      hip: { x: 148, y: 118 },
      knee: { x: 194, y: 132 },
      ankle: { x: 228, y: 162 },
      arrowFrom: { x: 176, y: 76 },
      arrowTo: { x: 176, y: 112 },
      prop: 'bench_dips',
      activePoint: { x: 134, y: 86 },
    },
    mid: {
      head: { x: 144, y: 80 },
      neck: { x: 144, y: 92 },
      shoulder: { x: 142, y: 102 },
      elbow: { x: 114, y: 96 },
      hand: { x: 118, y: 114 },
      hip: { x: 148, y: 142 },
      knee: { x: 194, y: 142 },
      ankle: { x: 228, y: 162 },
      arrowFrom: { x: 176, y: 112 },
      arrowTo: { x: 176, y: 76 },
      prop: 'bench_dips',
      activePoint: { x: 128, y: 98 },
    },
  },
  back_extension: {
    start: {
      head: { x: 212, y: 128 },
      neck: { x: 202, y: 118 },
      shoulder: { x: 194, y: 112 },
      elbow: { x: 198, y: 126 },
      hand: { x: 186, y: 118 },
      hip: { x: 168, y: 94 },
      knee: { x: 130, y: 126 },
      ankle: { x: 96, y: 156 },
      arrowFrom: { x: 224, y: 124 },
      arrowTo: { x: 232, y: 54 },
      prop: 'back_ext_bench',
      activePoint: { x: 178, y: 100 },
    },
    mid: {
      head: { x: 228, y: 52 },
      neck: { x: 216, y: 60 },
      shoulder: { x: 208, y: 66 },
      elbow: { x: 212, y: 82 },
      hand: { x: 200, y: 74 },
      hip: { x: 168, y: 94 },
      knee: { x: 130, y: 126 },
      ankle: { x: 96, y: 156 },
      arrowFrom: { x: 232, y: 54 },
      arrowTo: { x: 224, y: 124 },
      prop: 'back_ext_bench',
      activePoint: { x: 184, y: 82 },
    },
  },
  leg_extension: {
    start: {
      head: { x: 118, y: 52 },
      neck: { x: 122, y: 66 },
      shoulder: { x: 126, y: 76 },
      elbow: { x: 130, y: 102 },
      hand: { x: 146, y: 118 },
      hip: { x: 134, y: 118 },
      knee: { x: 178, y: 118 },
      ankle: { x: 176, y: 158 },
      arrowFrom: { x: 192, y: 156 },
      arrowTo: { x: 226, y: 122 },
      prop: 'leg_ext_machine',
      activePoint: { x: 158, y: 114 },
    },
    mid: {
      head: { x: 118, y: 52 },
      neck: { x: 122, y: 66 },
      shoulder: { x: 126, y: 76 },
      elbow: { x: 130, y: 102 },
      hand: { x: 146, y: 118 },
      hip: { x: 134, y: 118 },
      knee: { x: 178, y: 118 },
      ankle: { x: 224, y: 118 },
      arrowFrom: { x: 226, y: 122 },
      arrowTo: { x: 192, y: 156 },
      prop: 'leg_ext_machine',
      activePoint: { x: 158, y: 114 },
    },
  },
  bodyweight_squat: {
    start: {
      head: { x: 158, y: 30 },
      neck: { x: 158, y: 44 },
      shoulder: { x: 158, y: 54 },
      elbow: { x: 182, y: 60 },
      hand: { x: 204, y: 58 },
      hip: { x: 156, y: 100 },
      knee: { x: 160, y: 132 },
      ankle: { x: 158, y: 162 },
      arrowFrom: { x: 122, y: 64 },
      arrowTo: { x: 122, y: 124 },
      prop: 'floor',
      activePoint: { x: 158, y: 118 },
    },
    mid: {
      head: { x: 164, y: 72 },
      neck: { x: 158, y: 84 },
      shoulder: { x: 154, y: 92 },
      elbow: { x: 186, y: 90 },
      hand: { x: 214, y: 88 },
      hip: { x: 126, y: 128 },
      knee: { x: 172, y: 128 },
      ankle: { x: 158, y: 162 },
      arrowFrom: { x: 122, y: 124 },
      arrowTo: { x: 122, y: 64 },
      prop: 'floor',
      activePoint: { x: 152, y: 128 },
    },
  },
  lying_leg_curl: {
    start: {
      head: { x: 90, y: 102 },
      neck: { x: 104, y: 110 },
      shoulder: { x: 114, y: 112 },
      elbow: { x: 96, y: 126 },
      hand: { x: 84, y: 120 },
      hip: { x: 168, y: 114 },
      knee: { x: 210, y: 120 },
      ankle: { x: 248, y: 126 },
      arrowFrom: { x: 248, y: 112 },
      arrowTo: { x: 212, y: 72 },
      prop: 'lying_curl_machine',
      activePoint: { x: 192, y: 114 },
    },
    mid: {
      head: { x: 90, y: 102 },
      neck: { x: 104, y: 110 },
      shoulder: { x: 114, y: 112 },
      elbow: { x: 96, y: 126 },
      hand: { x: 84, y: 120 },
      hip: { x: 168, y: 114 },
      knee: { x: 210, y: 120 },
      ankle: { x: 192, y: 82 },
      arrowFrom: { x: 212, y: 72 },
      arrowTo: { x: 248, y: 112 },
      prop: 'lying_curl_machine',
      activePoint: { x: 192, y: 114 },
    },
  },
  seated_calf_raise: {
    start: {
      head: { x: 132, y: 48 },
      neck: { x: 132, y: 62 },
      shoulder: { x: 134, y: 72 },
      elbow: { x: 148, y: 98 },
      hand: { x: 174, y: 106 },
      hip: { x: 134, y: 116 },
      knee: { x: 178, y: 118 },
      ankle: { x: 178, y: 162 },
      arrowFrom: { x: 204, y: 154 },
      arrowTo: { x: 204, y: 116 },
      prop: 'calf_machine',
      activePoint: { x: 174, y: 142 },
    },
    mid: {
      head: { x: 132, y: 48 },
      neck: { x: 132, y: 62 },
      shoulder: { x: 134, y: 72 },
      elbow: { x: 148, y: 94 },
      hand: { x: 174, y: 94 },
      hip: { x: 134, y: 116 },
      knee: { x: 178, y: 102 },
      ankle: { x: 184, y: 148 },
      arrowFrom: { x: 204, y: 116 },
      arrowTo: { x: 204, y: 154 },
      prop: 'calf_machine',
      activePoint: { x: 176, y: 132 },
    },
  },
  db_shoulder_press: {
    start: {
      head: { x: 148, y: 58 },
      neck: { x: 148, y: 70 },
      shoulder: { x: 148, y: 80 },
      elbow: { x: 130, y: 92 },
      hand: { x: 126, y: 64 },
      elbow2: { x: 168, y: 92 },
      hand2: { x: 172, y: 64 },
      hip: { x: 148, y: 124 },
      knee: { x: 184, y: 128 },
      ankle: { x: 186, y: 162 },
      arrowFrom: { x: 202, y: 68 },
      arrowTo: { x: 202, y: 24 },
      prop: 'seated_bench',
      activePoint: { x: 148, y: 78 },
    },
    mid: {
      head: { x: 148, y: 58 },
      neck: { x: 148, y: 70 },
      shoulder: { x: 148, y: 80 },
      elbow: { x: 136, y: 52 },
      hand: { x: 140, y: 22 },
      elbow2: { x: 162, y: 52 },
      hand2: { x: 158, y: 22 },
      hip: { x: 148, y: 124 },
      knee: { x: 184, y: 128 },
      ankle: { x: 186, y: 162 },
      arrowFrom: { x: 202, y: 24 },
      arrowTo: { x: 202, y: 68 },
      prop: 'seated_bench',
      activePoint: { x: 148, y: 78 },
    },
  },
  db_lateral_raise: {
    start: {
      head: { x: 160, y: 34 },
      neck: { x: 160, y: 48 },
      shoulder: { x: 146, y: 58 },
      elbow: { x: 138, y: 88 },
      hand: { x: 134, y: 114 },
      elbow2: { x: 182, y: 88 },
      hand2: { x: 186, y: 114 },
      hip: { x: 160, y: 106 },
      knee: { x: 154, y: 136 },
      ankle: { x: 152, y: 162 },
      arrowFrom: { x: 204, y: 104 },
      arrowTo: { x: 224, y: 58 },
      prop: 'floor',
      activePoint: { x: 174, y: 58 },
    },
    mid: {
      head: { x: 160, y: 34 },
      neck: { x: 160, y: 48 },
      shoulder: { x: 146, y: 58 },
      elbow: { x: 114, y: 62 },
      hand: { x: 86, y: 60 },
      elbow2: { x: 206, y: 62 },
      hand2: { x: 234, y: 60 },
      hip: { x: 160, y: 106 },
      knee: { x: 154, y: 136 },
      ankle: { x: 152, y: 162 },
      arrowFrom: { x: 224, y: 58 },
      arrowTo: { x: 204, y: 104 },
      prop: 'floor',
      activePoint: { x: 174, y: 58 },
    },
  },
  db_front_raise: {
    start: {
      head: { x: 142, y: 34 },
      neck: { x: 142, y: 48 },
      shoulder: { x: 144, y: 58 },
      elbow: { x: 148, y: 88 },
      hand: { x: 154, y: 116 },
      hip: { x: 142, y: 106 },
      knee: { x: 144, y: 136 },
      ankle: { x: 142, y: 162 },
      arrowFrom: { x: 178, y: 108 },
      arrowTo: { x: 208, y: 58 },
      prop: 'floor',
      activePoint: { x: 148, y: 58 },
    },
    mid: {
      head: { x: 142, y: 34 },
      neck: { x: 142, y: 48 },
      shoulder: { x: 144, y: 58 },
      elbow: { x: 176, y: 60 },
      hand: { x: 208, y: 58 },
      hip: { x: 142, y: 106 },
      knee: { x: 144, y: 136 },
      ankle: { x: 142, y: 162 },
      arrowFrom: { x: 208, y: 58 },
      arrowTo: { x: 178, y: 108 },
      prop: 'floor',
      activePoint: { x: 148, y: 58 },
    },
  },
  reverse_fly: {
    start: {
      head: { x: 160, y: 48 },
      neck: { x: 160, y: 62 },
      shoulder: { x: 144, y: 72 },
      elbow: { x: 142, y: 84 },
      hand: { x: 152, y: 72 },
      elbow2: { x: 178, y: 84 },
      hand2: { x: 168, y: 72 },
      hip: { x: 160, y: 118 },
      knee: { x: 148, y: 140 },
      ankle: { x: 148, y: 162 },
      arrowFrom: { x: 138, y: 54 },
      arrowTo: { x: 86, y: 54 },
      prop: 'seated_machine',
      activePoint: { x: 146, y: 72 },
    },
    mid: {
      head: { x: 160, y: 48 },
      neck: { x: 160, y: 62 },
      shoulder: { x: 144, y: 72 },
      elbow: { x: 108, y: 74 },
      hand: { x: 84, y: 74 },
      elbow2: { x: 212, y: 74 },
      hand2: { x: 236, y: 74 },
      hip: { x: 160, y: 118 },
      knee: { x: 148, y: 140 },
      ankle: { x: 148, y: 162 },
      arrowFrom: { x: 86, y: 54 },
      arrowTo: { x: 138, y: 54 },
      prop: 'seated_machine',
      activePoint: { x: 146, y: 72 },
    },
  },
  db_shrugs: {
    start: {
      head: { x: 160, y: 34 },
      neck: { x: 160, y: 48 },
      shoulder: { x: 144, y: 64 },
      elbow: { x: 138, y: 94 },
      hand: { x: 138, y: 122 },
      elbow2: { x: 182, y: 94 },
      hand2: { x: 182, y: 122 },
      hip: { x: 160, y: 108 },
      knee: { x: 152, y: 136 },
      ankle: { x: 152, y: 162 },
      arrowFrom: { x: 204, y: 76 },
      arrowTo: { x: 204, y: 44 },
      prop: 'floor',
      activePoint: { x: 160, y: 52 },
    },
    mid: {
      head: { x: 160, y: 34 },
      neck: { x: 160, y: 48 },
      shoulder: { x: 144, y: 50 },
      elbow: { x: 138, y: 80 },
      hand: { x: 138, y: 108 },
      elbow2: { x: 182, y: 80 },
      hand2: { x: 182, y: 108 },
      hip: { x: 160, y: 108 },
      knee: { x: 152, y: 136 },
      ankle: { x: 152, y: 162 },
      arrowFrom: { x: 204, y: 44 },
      arrowTo: { x: 204, y: 76 },
      prop: 'floor',
      activePoint: { x: 160, y: 48 },
    },
  },
  crunches: {
    start: {
      head: { x: 84, y: 146 },
      neck: { x: 100, y: 152 },
      shoulder: { x: 112, y: 154 },
      elbow: { x: 118, y: 134 },
      hand: { x: 128, y: 146 },
      hip: { x: 170, y: 156 },
      knee: { x: 204, y: 122 },
      ankle: { x: 232, y: 160 },
      arrowFrom: { x: 92, y: 126 },
      arrowTo: { x: 132, y: 100 },
      prop: 'mat',
      activePoint: { x: 146, y: 152 },
    },
    mid: {
      head: { x: 118, y: 108 },
      neck: { x: 126, y: 122 },
      shoulder: { x: 134, y: 132 },
      elbow: { x: 146, y: 116 },
      hand: { x: 152, y: 130 },
      hip: { x: 170, y: 156 },
      knee: { x: 204, y: 122 },
      ankle: { x: 232, y: 160 },
      arrowFrom: { x: 132, y: 100 },
      arrowTo: { x: 92, y: 126 },
      prop: 'mat',
      activePoint: { x: 154, y: 144 },
    },
  },
};

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  exercise,
  lang,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [manualPhase, setManualPhase] = useState<Phase | null>(null);
  const [progress, setProgress] = useState(0); // 0 -> 1 -> 0

  useEffect(() => {
    if (!isPlaying || manualPhase !== null) return;
    let rafId = 0;
    const startTime = performance.now();
    const cycleMs = 3400; // Matches controlled eccentric/pause/concentric feel

    const tick = (now: number) => {
      const elapsed = (now - startTime) % cycleMs;
      const ratio = elapsed / cycleMs;
      // Smooth hold at peak (0.45..0.55)
      let p = 0;
      if (ratio < 0.42) {
        p = 0.5 - 0.5 * Math.cos((ratio / 0.42) * Math.PI);
      } else if (ratio < 0.58) {
        p = 1;
      } else {
        const downRatio = (ratio - 0.58) / 0.42;
        p = 0.5 + 0.5 * Math.cos(downRatio * Math.PI);
      }
      setProgress(p);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, manualPhase, exercise.id]);

  const frames = MOTION_KEYFRAMES[exercise.motionPattern];
  const effectiveT =
    manualPhase === 'start' ? 0 : manualPhase === 'mid' ? 1 : manualPhase === 'end' ? 0.15 : progress;
  const pose = interpolatePose(frames.start, frames.mid, effectiveT);

  const activePhaseLabel: Phase =
    manualPhase !== null
      ? manualPhase
      : effectiveT < 0.25
        ? 'start'
        : effectiveT > 0.72
          ? 'mid'
          : 'end';

  const isFrontViewSymmetrical = Boolean(pose.elbow2 && pose.hand2);

  const handlePhaseSelect = (phase: Phase) => {
    setManualPhase(phase);
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setManualPhase(null);
      setIsPlaying(true);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/8 bg-[#0E1015]">
      {/* Interactive SVG Biomechanical Stage */}
      <div className="relative">
        <svg
          viewBox="0 0 320 190"
          className={`w-full ${compact ? 'h-44' : 'h-56 sm:h-64'}`}
          role="img"
          aria-label={`${exercise.nameEn} biomechanical movement demonstration`}
        >
          <defs>
            <linearGradient id={`bg-${exercise.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#141821" />
              <stop offset="100%" stopColor="#0C0E13" />
            </linearGradient>
            <marker
              id={`arrow-${exercise.id}`}
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#C8F135" />
            </marker>
          </defs>

          <rect width="320" height="190" fill={`url(#bg-${exercise.id})`} />

          {/* Subtle architectural measurement grid */}
          <g stroke="#ffffff" strokeOpacity="0.035" strokeWidth="1">
            {[40, 80, 120, 160, 200, 240, 280].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="168" />
            ))}
            {[40, 80, 120, 160].map((y) => (
              <line key={y} x1="0" y1={y} x2="320" y2={y} />
            ))}
          </g>

          {/* Ground plane */}
          <line x1="20" y1="166" x2="300" y2="166" stroke="#2D3342" strokeWidth="2" />

          {/* EQUIPMENT PROPS */}
          {(pose.prop === 'flat_bench_barbell' || pose.prop === 'flat_bench_db') && (
            <g>
              <rect x="82" y="120" width="122" height="10" rx="3" fill="#2A303D" stroke="#3F4759" />
              <line x1="100" y1="130" x2="96" y2="165" stroke="#3F4759" strokeWidth="4" />
              <line x1="184" y1="130" x2="188" y2="165" stroke="#3F4759" strokeWidth="4" />
              {pose.prop === 'flat_bench_barbell' && (
                <>
                  <line x1="86" y1="36" x2="86" y2="165" stroke="#2F3544" strokeWidth="3" />
                  <circle cx={pose.hand.x} cy={pose.hand.y} r="13" fill="none" stroke="#9CA3AF" strokeWidth="3" />
                  <circle cx={pose.hand.x} cy={pose.hand.y} r="4" fill="#E5E7EB" />
                </>
              )}
              {pose.prop === 'flat_bench_db' && (
                <rect
                  x={pose.hand.x - 10}
                  y={pose.hand.y - 5}
                  width="20"
                  height="10"
                  rx="3"
                  fill="#9CA3AF"
                />
              )}
            </g>
          )}

          {pose.prop === 'incline_bench' && (
            <g>
              <line x1="104" y1="78" x2="178" y2="132" stroke="#3F4759" strokeWidth="10" strokeLinecap="round" />
              <line x1="176" y1="132" x2="210" y2="132" stroke="#3F4759" strokeWidth="9" strokeLinecap="round" />
              <line x1="126" y1="96" x2="120" y2="165" stroke="#2F3544" strokeWidth="4" />
              <line x1="196" y1="134" x2="202" y2="165" stroke="#2F3544" strokeWidth="4" />
              <rect x={pose.hand.x - 9} y={pose.hand.y - 5} width="18" height="10" rx="3" fill="#9CA3AF" />
            </g>
          )}

          {(pose.prop === 'seated_machine' || pose.prop === 'row_machine' || pose.prop === 'triceps_machine') && (
            <g>
              <rect x="108" y="130" width="44" height="8" rx="3" fill="#2A303D" />
              <rect x="110" y="68" width="8" height="62" rx="3" fill="#2A303D" />
              <line x1="128" y1="138" x2="128" y2="165" stroke="#3F4759" strokeWidth="4" />
              <rect x="236" y="42" width="24" height="122" rx="3" fill="#1A1E28" stroke="#2E3443" />
              <line
                x1={pose.hand.x}
                y1={pose.hand.y}
                x2="236"
                y2={pose.prop === 'triceps_machine' ? 56 : pose.hand.y}
                stroke="#64748B"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
            </g>
          )}

          {pose.prop === 'preacher_pad' && (
            <g>
              <rect x="108" y="132" width="38" height="8" rx="3" fill="#2A303D" />
              <line x1="126" y1="140" x2="126" y2="165" stroke="#3F4759" strokeWidth="4" />
              <line x1="146" y1="84" x2="184" y2="112" stroke="#3F4759" strokeWidth="10" strokeLinecap="round" />
              <line x1="168" y1="104" x2="168" y2="165" stroke="#2F3544" strokeWidth="4" />
              <circle cx={pose.hand.x} cy={pose.hand.y} r="7" fill="#9CA3AF" />
            </g>
          )}

          {pose.prop === 'wrist_pad' && (
            <g>
              <rect x="108" y="132" width="38" height="8" rx="3" fill="#2A303D" />
              <rect x="150" y="110" width="48" height="8" rx="3" fill="#3F4759" />
              <line x1="174" y1="118" x2="174" y2="165" stroke="#2F3544" strokeWidth="4" />
              <circle cx={pose.hand.x} cy={pose.hand.y} r="6" fill="#9CA3AF" />
            </g>
          )}

          {pose.prop === 'captains_chair' && (
            <g>
              <line x1="136" y1="36" x2="136" y2="165" stroke="#3F4759" strokeWidth="6" />
              <rect x="142" y="84" width="36" height="8" rx="3" fill="#4B5563" />
              <line x1="136" y1="165" x2="196" y2="165" stroke="#3F4759" strokeWidth="4" />
            </g>
          )}

          {pose.prop === 'pullup_bar' && (
            <g>
              <line x1="94" y1="22" x2="226" y2="22" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
              <line x1="96" y1="22" x2="96" y2="165" stroke="#2D3342" strokeWidth="4" />
              <line x1="224" y1="22" x2="224" y2="165" stroke="#2D3342" strokeWidth="4" />
            </g>
          )}

          {pose.prop === 'lat_machine' && (
            <g>
              <line x1="168" y1="14" x2="168" y2={pose.hand.y} stroke="#64748B" strokeWidth="2" />
              <line x1={pose.hand.x - 24} y1={pose.hand.y} x2={pose.hand.x + 24} y2={pose.hand.y} stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
              <rect x="130" y="132" width="44" height="8" rx="3" fill="#2A303D" />
              <rect x="172" y="114" width="22" height="7" rx="3" fill="#4B5563" />
              <line x1="150" y1="140" x2="150" y2="165" stroke="#3F4759" strokeWidth="4" />
            </g>
          )}

          {pose.prop === 'tbar' && (
            <g>
              <line x1="88" y1="162" x2={pose.hand.x + 14} y2={pose.hand.y + 4} stroke="#64748B" strokeWidth="4" />
              <circle cx={pose.hand.x + 6} cy={pose.hand.y + 8} r="12" fill="none" stroke="#9CA3AF" strokeWidth="3.5" />
            </g>
          )}

          {pose.prop === 'bench_row' && (
            <g>
              <rect x="108" y="118" width="112" height="9" rx="3" fill="#2A303D" />
              <line x1="122" y1="127" x2="120" y2="165" stroke="#3F4759" strokeWidth="4" />
              <line x1="206" y1="127" x2="208" y2="165" stroke="#3F4759" strokeWidth="4" />
              <rect x={pose.hand.x - 10} y={pose.hand.y - 5} width="20" height="10" rx="3" fill="#9CA3AF" />
            </g>
          )}

          {pose.prop === 'seated_bench' && (
            <g>
              <rect x="128" y="132" width="44" height="8" rx="3" fill="#2A303D" />
              <line x1="134" y1="68" x2="132" y2="132" stroke="#3F4759" strokeWidth="7" strokeLinecap="round" />
              <line x1="148" y1="140" x2="148" y2="165" stroke="#3F4759" strokeWidth="4" />
              <circle cx={pose.hand.x} cy={pose.hand.y} r="7" fill="#9CA3AF" />
              {pose.hand2 && <circle cx={pose.hand2.x} cy={pose.hand2.y} r="7" fill="#9CA3AF" />}
            </g>
          )}

          {pose.prop === 'bench_dips' && (
            <g>
              <rect x="64" y="116" width="66" height="10" rx="3" fill="#3F4759" />
              <line x1="78" y1="126" x2="76" y2="165" stroke="#2F3544" strokeWidth="4" />
              <line x1="116" y1="126" x2="118" y2="165" stroke="#2F3544" strokeWidth="4" />
            </g>
          )}

          {pose.prop === 'back_ext_bench' && (
            <g>
              <line x1="92" y1="164" x2="174" y2="104" stroke="#3F4759" strokeWidth="6" strokeLinecap="round" />
              <rect x="156" y="96" width="22" height="10" rx="4" fill="#64748B" />
              <circle cx="94" cy="156" r="6" fill="#64748B" />
              <line x1="148" y1="124" x2="162" y2="165" stroke="#2F3544" strokeWidth="4" />
            </g>
          )}

          {pose.prop === 'leg_ext_machine' && (
            <g>
              <rect x="118" y="124" width="60" height="9" rx="3" fill="#2A303D" />
              <line x1="116" y1="68" x2="124" y2="124" stroke="#3F4759" strokeWidth="8" strokeLinecap="round" />
              <line x1="178" y1="122" x2={pose.ankle.x} y2={pose.ankle.y} stroke="#64748B" strokeWidth="3" />
              <circle cx={pose.ankle.x} cy={pose.ankle.y} r="7" fill="#9CA3AF" />
            </g>
          )}

          {pose.prop === 'lying_curl_machine' && (
            <g>
              <rect x="86" y="120" width="124" height="10" rx="3" fill="#2A303D" />
              <line x1="106" y1="130" x2="104" y2="165" stroke="#3F4759" strokeWidth="4" />
              <line x1="194" y1="130" x2="196" y2="165" stroke="#3F4759" strokeWidth="4" />
              <circle cx={pose.ankle.x} cy={pose.ankle.y - 4} r="7" fill="#9CA3AF" />
            </g>
          )}

          {pose.prop === 'calf_machine' && (
            <g>
              <rect x="116" y="122" width="44" height="9" rx="3" fill="#2A303D" />
              <rect x="166" y={pose.knee.y - 12} width="24" height="8" rx="3" fill="#64748B" />
              <rect x="172" y="156" width="24" height="8" rx="2" fill="#3F4759" />
            </g>
          )}

          {pose.prop === 'mat' && (
            <rect x="64" y="160" width="192" height="5" rx="2.5" fill="#2B3242" />
          )}

          {/* Free dumbbell visual on standing dumbbell movements */}
          {(exercise.motionPattern === 'alt_db_curl' ||
            exercise.motionPattern === 'db_lateral_raise' ||
            exercise.motionPattern === 'db_front_raise' ||
            exercise.motionPattern === 'db_shrugs') && (
            <g>
              <circle cx={pose.hand.x} cy={pose.hand.y} r="6.5" fill="#9CA3AF" />
              {pose.hand2 && <circle cx={pose.hand2.x} cy={pose.hand2.y} r="6.5" fill="#9CA3AF" />}
            </g>
          )}

          {/* PRIMARY MUSCLE TARGET ZONE GLOW */}
          <circle
            cx={pose.activePoint.x}
            cy={pose.activePoint.y}
            r="14"
            fill="#C8F135"
            fillOpacity={0.14 + effectiveT * 0.16}
          />
          <circle
            cx={pose.activePoint.x}
            cy={pose.activePoint.y}
            r="5.5"
            fill="#C8F135"
            fillOpacity="0.85"
          />

          {/* ANATOMICAL KINEMATIC ATHLETE FIGURE */}
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Legs */}
            <line
              x1={pose.hip.x}
              y1={pose.hip.y}
              x2={pose.knee.x}
              y2={pose.knee.y}
              stroke="#D1D5DB"
              strokeWidth="7"
            />
            <line
              x1={pose.knee.x}
              y1={pose.knee.y}
              x2={pose.ankle.x}
              y2={pose.ankle.y}
              stroke="#9CA3AF"
              strokeWidth="6"
            />
            {/* Second leg in symmetrical front views */}
            {isFrontViewSymmetrical && (
              <>
                <line
                  x1={pose.hip.x}
                  y1={pose.hip.y}
                  x2={320 - pose.knee.x}
                  y2={pose.knee.y}
                  stroke="#D1D5DB"
                  strokeWidth="7"
                />
                <line
                  x1={320 - pose.knee.x}
                  y1={pose.knee.y}
                  x2={320 - pose.ankle.x}
                  y2={pose.ankle.y}
                  stroke="#9CA3AF"
                  strokeWidth="6"
                />
              </>
            )}

            {/* Spine / Torso */}
            <line
              x1={pose.hip.x}
              y1={pose.hip.y}
              x2={pose.neck.x}
              y2={pose.neck.y}
              stroke="#F3F4F6"
              strokeWidth="9"
            />

            {/* Arms */}
            <line
              x1={pose.shoulder.x}
              y1={pose.shoulder.y}
              x2={pose.elbow.x}
              y2={pose.elbow.y}
              stroke="#E5E7EB"
              strokeWidth="6.5"
            />
            <line
              x1={pose.elbow.x}
              y1={pose.elbow.y}
              x2={pose.hand.x}
              y2={pose.hand.y}
              stroke="#C8F135"
              strokeWidth="5.5"
            />

            {pose.elbow2 && pose.hand2 && (
              <>
                <line
                  x1={320 - pose.shoulder.x}
                  y1={pose.shoulder.y}
                  x2={pose.elbow2.x}
                  y2={pose.elbow2.y}
                  stroke="#E5E7EB"
                  strokeWidth="6.5"
                />
                <line
                  x1={pose.elbow2.x}
                  y1={pose.elbow2.y}
                  x2={pose.hand2.x}
                  y2={pose.hand2.y}
                  stroke="#C8F135"
                  strokeWidth="5.5"
                />
              </>
            )}

            {/* Head */}
            <circle cx={pose.head.x} cy={pose.head.y} r="10.5" fill="#F3F4F6" />

            {/* Key Joint Pivots */}
            {[pose.shoulder, pose.elbow, pose.hip, pose.knee].map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r="3.2"
                fill="#0A0B0E"
                stroke="#C8F135"
                strokeWidth="1.5"
              />
            ))}
          </g>

          {/* DIRECTIONAL MOVEMENT VECTOR ARROW */}
          <line
            x1={pose.arrowFrom.x}
            y1={pose.arrowFrom.y}
            x2={pose.arrowTo.x}
            y2={pose.arrowTo.y}
            stroke="#C8F135"
            strokeWidth="2.2"
            strokeDasharray="4 3"
            markerEnd={`url(#arrow-${exercise.id})`}
          />
        </svg>

        {/* Subtle tempo & motion phase overlay bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-[#12151C] px-3 py-2 text-xs"
          dir="ltr"
        >
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#1C202B] px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:bg-[#262C3B]"
              aria-label={isPlaying ? 'Pause movement demonstration' : 'Play movement demonstration'}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5 text-[#C8F135]" /> : <Play className="h-3.5 w-3.5 text-[#C8F135]" />}
              <span>{isPlaying ? (lang === 'fa' ? 'توقف' : 'Pause') : (lang === 'fa' ? 'پخش' : 'Play')}</span>
            </button>

            <div className="flex items-center rounded-lg bg-[#0A0B0E] p-0.5">
              {(['start', 'mid', 'end'] as Phase[]).map((p) => {
                const isActive = activePhaseLabel === p;
                const label =
                  p === 'start'
                    ? lang === 'fa'
                      ? 'شروع'
                      : 'Start'
                    : p === 'mid'
                      ? lang === 'fa'
                        ? 'اوج'
                        : 'Peak'
                      : lang === 'fa'
                        ? 'بازگشت'
                        : 'Return';
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePhaseSelect(p)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition whitespace-nowrap ${
                      isActive
                        ? 'bg-[#C8F135] text-[#0A0B0E]'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="font-num text-[11px] text-zinc-400">
            Tempo: <span className="text-zinc-200">{exercise.tempo.eccentric}</span> ·{' '}
            <span className="text-[#C8F135]">{exercise.tempo.pause}</span> ·{' '}
            <span className="text-zinc-200">{exercise.tempo.concentric}</span>
          </div>
        </div>
      </div>

      {/* Honest offline educational source notice */}
      {!compact && (
        <div className="border-t border-white/6 bg-[#0B0D12] px-3.5 py-2 text-[11px] leading-relaxed text-zinc-500">
          {lang === 'fa' ? (
            <>
              شبیه‌سازی بیومکانیکی کاملاً آفلاین با مسیر نیرو و نقطه درگیری عضله. مراجع تکنیکی معتبر:{' '}
              <span className="ltr-inline text-zinc-400">{exercise.referenceSources.join(' · ')}</span>
            </>
          ) : (
            <>
              100% offline biomechanical motion sequence with directional force vector. Technique aligned with{' '}
              <span className="text-zinc-400">{exercise.referenceSources.join(' · ')}</span> (no broken external GIF dependencies).
            </>
          )}
        </div>
      )}
    </div>
  );
};
