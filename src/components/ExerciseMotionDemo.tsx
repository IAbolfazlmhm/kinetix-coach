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

type PropType =
  | 'floor'
  | 'flat_bench_barbell'
  | 'flat_bench_db'
  | 'pec_deck_fly'
  | 'incline_bench'
  | 'mechanical_chest_press'
  | 'cable_low_curl'
  | 'preacher_bench'
  | 'standing_alt_db'
  | 'wrist_bench'
  | 'captains_chair'
  | 'assisted_pullup'
  | 'lat_pulldown_machine'
  | 'chest_supported_hrow'
  | 'tbar_landmine'
  | 'one_arm_bench_row'
  | 'cable_high_pushdown'
  | 'seated_overhead_db'
  | 'bench_dips'
  | 'roman_chair'
  | 'leg_ext_machine'
  | 'lying_curl_machine'
  | 'seated_calf_machine'
  | 'front_seated_press'
  | 'front_standing_db'
  | 'front_reverse_pec_deck'
  | 'decline_ab_bench';

interface Pose {
  view: 'side' | 'front';
  seatedFront?: boolean;
  head: Point;
  neck: Point;
  shoulder: Point;
  shoulder2?: Point;
  elbow: Point;
  hand: Point;
  elbow2?: Point;
  hand2?: Point;
  hip: Point;
  knee: Point;
  ankle: Point;
  // Optional support limb (e.g. one-arm bench row bracing hand/knee)
  supportHand?: Point;
  supportKnee?: Point;
  // Force direction arrow
  arrowFrom: Point;
  arrowTo: Point;
  prop: PropType;
  activePoint: Point;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPoint(p1: Point, p2: Point, t: number): Point {
  return { x: lerp(p1.x, p2.x, t), y: lerp(p1.y, p2.y, t) };
}

function interpolatePose(a: Pose, b: Pose, t: number): Pose {
  return {
    view: a.view,
    seatedFront: a.seatedFront,
    head: lerpPoint(a.head, b.head, t),
    neck: lerpPoint(a.neck, b.neck, t),
    shoulder: lerpPoint(a.shoulder, b.shoulder, t),
    shoulder2: a.shoulder2 && b.shoulder2 ? lerpPoint(a.shoulder2, b.shoulder2, t) : undefined,
    elbow: lerpPoint(a.elbow, b.elbow, t),
    hand: lerpPoint(a.hand, b.hand, t),
    elbow2: a.elbow2 && b.elbow2 ? lerpPoint(a.elbow2, b.elbow2, t) : undefined,
    hand2: a.hand2 && b.hand2 ? lerpPoint(a.hand2, b.hand2, t) : undefined,
    hip: lerpPoint(a.hip, b.hip, t),
    knee: lerpPoint(a.knee, b.knee, t),
    ankle: lerpPoint(a.ankle, b.ankle, t),
    supportHand: a.supportHand && b.supportHand ? lerpPoint(a.supportHand, b.supportHand, t) : undefined,
    supportKnee: a.supportKnee && b.supportKnee ? lerpPoint(a.supportKnee, b.supportKnee, t) : undefined,
    arrowFrom: lerpPoint(a.arrowFrom, b.arrowFrom, t),
    arrowTo: lerpPoint(a.arrowTo, b.arrowTo, t),
    prop: a.prop,
    activePoint: lerpPoint(a.activePoint, b.activePoint, t),
  };
}

const MOTION_POSES: Record<MotionPatternId, { start: Pose; mid: Pose }> = {
  // ================= DAY 1 =================
  pushup: {
    start: {
      view: 'side',
      head: { x: 248, y: 88 },
      neck: { x: 230, y: 98 },
      shoulder: { x: 222, y: 105 },
      elbow: { x: 220, y: 138 },
      hand: { x: 220, y: 170 },
      hip: { x: 162, y: 126 },
      knee: { x: 112, y: 148 },
      ankle: { x: 64, y: 168 },
      arrowFrom: { x: 222, y: 114 },
      arrowTo: { x: 222, y: 146 },
      prop: 'floor',
      activePoint: { x: 214, y: 112 },
    },
    mid: {
      view: 'side',
      head: { x: 248, y: 130 },
      neck: { x: 230, y: 138 },
      shoulder: { x: 222, y: 144 },
      elbow: { x: 202, y: 148 },
      hand: { x: 220, y: 170 },
      hip: { x: 162, y: 152 },
      knee: { x: 112, y: 160 },
      ankle: { x: 64, y: 168 },
      arrowFrom: { x: 222, y: 144 },
      arrowTo: { x: 222, y: 104 },
      prop: 'floor',
      activePoint: { x: 214, y: 146 },
    },
  },

  barbell_bench: {
    start: {
      view: 'side',
      head: { x: 108, y: 128 },
      neck: { x: 126, y: 130 },
      shoulder: { x: 140, y: 132 },
      elbow: { x: 146, y: 98 },
      hand: { x: 144, y: 60 },
      hip: { x: 198, y: 134 },
      knee: { x: 234, y: 140 },
      ankle: { x: 236, y: 174 },
      arrowFrom: { x: 150, y: 64 },
      arrowTo: { x: 156, y: 110 },
      prop: 'flat_bench_barbell',
      activePoint: { x: 150, y: 126 },
    },
    mid: {
      view: 'side',
      head: { x: 108, y: 128 },
      neck: { x: 126, y: 130 },
      shoulder: { x: 140, y: 132 },
      elbow: { x: 150, y: 148 },
      hand: { x: 154, y: 114 },
      hip: { x: 198, y: 134 },
      knee: { x: 234, y: 140 },
      ankle: { x: 236, y: 174 },
      arrowFrom: { x: 154, y: 112 },
      arrowTo: { x: 144, y: 62 },
      prop: 'flat_bench_barbell',
      activePoint: { x: 152, y: 124 },
    },
  },

  dumbbell_bench: {
    start: {
      view: 'side',
      head: { x: 108, y: 128 },
      neck: { x: 126, y: 130 },
      shoulder: { x: 140, y: 132 },
      elbow: { x: 144, y: 98 },
      hand: { x: 144, y: 62 },
      hip: { x: 198, y: 134 },
      knee: { x: 234, y: 140 },
      ankle: { x: 236, y: 174 },
      arrowFrom: { x: 148, y: 66 },
      arrowTo: { x: 150, y: 114 },
      prop: 'flat_bench_db',
      activePoint: { x: 148, y: 126 },
    },
    mid: {
      view: 'side',
      head: { x: 108, y: 128 },
      neck: { x: 126, y: 130 },
      shoulder: { x: 140, y: 132 },
      elbow: { x: 146, y: 150 },
      hand: { x: 150, y: 116 },
      hip: { x: 198, y: 134 },
      knee: { x: 234, y: 140 },
      ankle: { x: 236, y: 174 },
      arrowFrom: { x: 150, y: 114 },
      arrowTo: { x: 144, y: 64 },
      prop: 'flat_bench_db',
      activePoint: { x: 150, y: 124 },
    },
  },

  // Seated Machine Chest Fly (Pec Deck) — Clean symmetrical front view!
  chest_fly: {
    start: {
      view: 'front',
      seatedFront: true,
      head: { x: 170, y: 48 },
      neck: { x: 170, y: 65 },
      shoulder: { x: 146, y: 76 },
      shoulder2: { x: 194, y: 76 },
      elbow: { x: 104, y: 90 },
      hand: { x: 90, y: 74 },
      elbow2: { x: 236, y: 90 },
      hand2: { x: 250, y: 74 },
      hip: { x: 170, y: 132 },
      knee: { x: 144, y: 146 },
      ankle: { x: 142, y: 178 },
      arrowFrom: { x: 96, y: 82 },
      arrowTo: { x: 150, y: 86 },
      prop: 'pec_deck_fly',
      activePoint: { x: 170, y: 86 },
    },
    mid: {
      view: 'front',
      seatedFront: true,
      head: { x: 170, y: 48 },
      neck: { x: 170, y: 65 },
      shoulder: { x: 146, y: 76 },
      shoulder2: { x: 194, y: 76 },
      elbow: { x: 138, y: 96 },
      hand: { x: 158, y: 84 },
      elbow2: { x: 202, y: 96 },
      hand2: { x: 182, y: 84 },
      hip: { x: 170, y: 132 },
      knee: { x: 144, y: 146 },
      ankle: { x: 142, y: 178 },
      arrowFrom: { x: 152, y: 86 },
      arrowTo: { x: 98, y: 82 },
      prop: 'pec_deck_fly',
      activePoint: { x: 170, y: 86 },
    },
  },

  incline_db_press: {
    start: {
      view: 'side',
      head: { x: 118, y: 74 },
      neck: { x: 130, y: 88 },
      shoulder: { x: 140, y: 96 },
      elbow: { x: 146, y: 66 },
      hand: { x: 148, y: 34 },
      hip: { x: 176, y: 134 },
      knee: { x: 214, y: 140 },
      ankle: { x: 222, y: 174 },
      arrowFrom: { x: 152, y: 38 },
      arrowTo: { x: 152, y: 86 },
      prop: 'incline_bench',
      activePoint: { x: 148, y: 94 },
    },
    mid: {
      view: 'side',
      head: { x: 118, y: 74 },
      neck: { x: 130, y: 88 },
      shoulder: { x: 140, y: 96 },
      elbow: { x: 142, y: 118 },
      hand: { x: 154, y: 86 },
      hip: { x: 176, y: 134 },
      knee: { x: 214, y: 140 },
      ankle: { x: 222, y: 174 },
      arrowFrom: { x: 154, y: 84 },
      arrowTo: { x: 148, y: 36 },
      prop: 'incline_bench',
      activePoint: { x: 148, y: 92 },
    },
  },

  // Seated Mechanical Chest Press (پرس سینه نشسته مکانیک) — Solid pivoting overhead lever arm!
  machine_chest_press: {
    start: {
      view: 'side',
      head: { x: 148, y: 54 },
      neck: { x: 148, y: 70 },
      shoulder: { x: 148, y: 82 },
      elbow: { x: 134, y: 100 },
      hand: { x: 168, y: 92 },
      hip: { x: 156, y: 134 },
      knee: { x: 202, y: 136 },
      ankle: { x: 206, y: 174 },
      arrowFrom: { x: 172, y: 92 },
      arrowTo: { x: 222, y: 90 },
      prop: 'mechanical_chest_press',
      activePoint: { x: 158, y: 88 },
    },
    mid: {
      view: 'side',
      head: { x: 148, y: 54 },
      neck: { x: 148, y: 70 },
      shoulder: { x: 148, y: 82 },
      elbow: { x: 184, y: 88 },
      hand: { x: 220, y: 88 },
      hip: { x: 156, y: 134 },
      knee: { x: 202, y: 136 },
      ankle: { x: 206, y: 174 },
      arrowFrom: { x: 218, y: 88 },
      arrowTo: { x: 170, y: 92 },
      prop: 'mechanical_chest_press',
      activePoint: { x: 160, y: 88 },
    },
  },

  // Standing Cable Biceps Curl (جلو بازو سیم‌کش ایستاده) — Low pulley + bar!
  machine_biceps_curl: {
    start: {
      view: 'side',
      head: { x: 132, y: 40 },
      neck: { x: 132, y: 56 },
      shoulder: { x: 132, y: 66 },
      elbow: { x: 136, y: 100 },
      hand: { x: 166, y: 120 },
      hip: { x: 132, y: 112 },
      knee: { x: 134, y: 146 },
      ankle: { x: 132, y: 178 },
      arrowFrom: { x: 168, y: 116 },
      arrowTo: { x: 162, y: 74 },
      prop: 'cable_low_curl',
      activePoint: { x: 144, y: 88 },
    },
    mid: {
      view: 'side',
      head: { x: 132, y: 40 },
      neck: { x: 132, y: 56 },
      shoulder: { x: 132, y: 66 },
      elbow: { x: 140, y: 100 },
      hand: { x: 158, y: 70 },
      hip: { x: 132, y: 112 },
      knee: { x: 134, y: 146 },
      ankle: { x: 132, y: 178 },
      arrowFrom: { x: 162, y: 74 },
      arrowTo: { x: 168, y: 118 },
      prop: 'cable_low_curl',
      activePoint: { x: 144, y: 84 },
    },
  },

  // Preacher Curl (جلو بازو لاری — Scott Bench)
  preacher_curl: {
    start: {
      view: 'side',
      head: { x: 134, y: 52 },
      neck: { x: 140, y: 66 },
      shoulder: { x: 148, y: 76 },
      elbow: { x: 172, y: 104 },
      hand: { x: 204, y: 116 },
      hip: { x: 128, y: 130 },
      knee: { x: 156, y: 144 },
      ankle: { x: 150, y: 176 },
      arrowFrom: { x: 206, y: 112 },
      arrowTo: { x: 178, y: 70 },
      prop: 'preacher_bench',
      activePoint: { x: 164, y: 90 },
    },
    mid: {
      view: 'side',
      head: { x: 134, y: 52 },
      neck: { x: 140, y: 66 },
      shoulder: { x: 148, y: 76 },
      elbow: { x: 172, y: 104 },
      hand: { x: 174, y: 68 },
      hip: { x: 128, y: 130 },
      knee: { x: 156, y: 144 },
      ankle: { x: 150, y: 176 },
      arrowFrom: { x: 178, y: 70 },
      arrowTo: { x: 204, y: 114 },
      prop: 'preacher_bench',
      activePoint: { x: 164, y: 88 },
    },
  },

  // Alternating Dumbbell Curl — Front-facing standing athlete curling Left <-> Right!
  alt_db_curl: {
    start: {
      view: 'front',
      seatedFront: false,
      head: { x: 170, y: 38 },
      neck: { x: 170, y: 54 },
      shoulder: { x: 146, y: 64 },
      shoulder2: { x: 194, y: 64 },
      // Left arm down, right arm curled up
      elbow: { x: 140, y: 96 },
      hand: { x: 138, y: 128 },
      elbow2: { x: 200, y: 96 },
      hand2: { x: 198, y: 68 },
      hip: { x: 170, y: 114 },
      knee: { x: 156, y: 148 },
      ankle: { x: 154, y: 180 },
      arrowFrom: { x: 126, y: 120 },
      arrowTo: { x: 126, y: 74 },
      prop: 'standing_alt_db',
      activePoint: { x: 142, y: 84 },
    },
    mid: {
      view: 'front',
      seatedFront: false,
      head: { x: 170, y: 38 },
      neck: { x: 170, y: 54 },
      shoulder: { x: 146, y: 64 },
      shoulder2: { x: 194, y: 64 },
      // Left arm curled up, right arm down
      elbow: { x: 140, y: 96 },
      hand: { x: 142, y: 68 },
      elbow2: { x: 200, y: 96 },
      hand2: { x: 202, y: 128 },
      hip: { x: 170, y: 114 },
      knee: { x: 156, y: 148 },
      ankle: { x: 154, y: 180 },
      arrowFrom: { x: 214, y: 120 },
      arrowTo: { x: 214, y: 74 },
      prop: 'standing_alt_db',
      activePoint: { x: 198, y: 84 },
    },
  },

  wrist_curl: {
    start: {
      view: 'side',
      head: { x: 126, y: 58 },
      neck: { x: 132, y: 74 },
      shoulder: { x: 138, y: 84 },
      elbow: { x: 162, y: 116 },
      hand: { x: 208, y: 124 },
      hip: { x: 120, y: 132 },
      knee: { x: 162, y: 138 },
      ankle: { x: 162, y: 176 },
      arrowFrom: { x: 216, y: 124 },
      arrowTo: { x: 216, y: 100 },
      prop: 'wrist_bench',
      activePoint: { x: 186, y: 116 },
    },
    mid: {
      view: 'side',
      head: { x: 126, y: 58 },
      neck: { x: 132, y: 74 },
      shoulder: { x: 138, y: 84 },
      elbow: { x: 162, y: 116 },
      hand: { x: 206, y: 102 },
      hip: { x: 120, y: 132 },
      knee: { x: 162, y: 138 },
      ankle: { x: 162, y: 176 },
      arrowFrom: { x: 216, y: 102 },
      arrowTo: { x: 216, y: 124 },
      prop: 'wrist_bench',
      activePoint: { x: 186, y: 114 },
    },
  },

  captains_chair_knee_raise: {
    start: {
      view: 'side',
      head: { x: 152, y: 36 },
      neck: { x: 150, y: 50 },
      shoulder: { x: 150, y: 60 },
      elbow: { x: 156, y: 88 },
      hand: { x: 186, y: 84 },
      hip: { x: 150, y: 108 },
      knee: { x: 154, y: 142 },
      ankle: { x: 152, y: 172 },
      arrowFrom: { x: 164, y: 146 },
      arrowTo: { x: 196, y: 102 },
      prop: 'captains_chair',
      activePoint: { x: 154, y: 98 },
    },
    mid: {
      view: 'side',
      head: { x: 152, y: 36 },
      neck: { x: 150, y: 50 },
      shoulder: { x: 150, y: 60 },
      elbow: { x: 156, y: 88 },
      hand: { x: 186, y: 84 },
      hip: { x: 158, y: 104 },
      knee: { x: 196, y: 96 },
      ankle: { x: 186, y: 128 },
      arrowFrom: { x: 198, y: 98 },
      arrowTo: { x: 164, y: 146 },
      prop: 'captains_chair',
      activePoint: { x: 158, y: 94 },
    },
  },

  // ================= DAY 2 =================
  // Assisted Pull-Up Machine (بارفیکس دستگاه کمکی) — Counterweight stack + moving padded knee platform!
  pullup: {
    start: {
      view: 'side',
      head: { x: 150, y: 74 },
      neck: { x: 150, y: 88 },
      shoulder: { x: 150, y: 96 },
      elbow: { x: 156, y: 66 },
      hand: { x: 156, y: 34 },
      hip: { x: 152, y: 136 },
      knee: { x: 158, y: 162 },
      ankle: { x: 134, y: 160 },
      arrowFrom: { x: 126, y: 112 },
      arrowTo: { x: 126, y: 64 },
      prop: 'assisted_pullup',
      activePoint: { x: 146, y: 108 },
    },
    mid: {
      view: 'side',
      head: { x: 150, y: 26 },
      neck: { x: 150, y: 40 },
      shoulder: { x: 150, y: 50 },
      elbow: { x: 164, y: 76 },
      hand: { x: 156, y: 34 },
      hip: { x: 152, y: 90 },
      knee: { x: 158, y: 116 },
      ankle: { x: 134, y: 114 },
      arrowFrom: { x: 126, y: 62 },
      arrowTo: { x: 126, y: 110 },
      prop: 'assisted_pullup',
      activePoint: { x: 146, y: 64 },
    },
  },

  lat_pulldown: {
    start: {
      view: 'side',
      head: { x: 148, y: 72 },
      neck: { x: 150, y: 86 },
      shoulder: { x: 154, y: 94 },
      elbow: { x: 170, y: 68 },
      hand: { x: 186, y: 42 },
      hip: { x: 154, y: 138 },
      knee: { x: 194, y: 140 },
      ankle: { x: 194, y: 176 },
      arrowFrom: { x: 196, y: 48 },
      arrowTo: { x: 174, y: 92 },
      prop: 'lat_pulldown_machine',
      activePoint: { x: 148, y: 108 },
    },
    mid: {
      view: 'side',
      head: { x: 144, y: 74 },
      neck: { x: 146, y: 88 },
      shoulder: { x: 150, y: 96 },
      elbow: { x: 154, y: 124 },
      hand: { x: 168, y: 94 },
      hip: { x: 154, y: 138 },
      knee: { x: 194, y: 140 },
      ankle: { x: 194, y: 176 },
      arrowFrom: { x: 174, y: 92 },
      arrowTo: { x: 196, y: 48 },
      prop: 'lat_pulldown_machine',
      activePoint: { x: 146, y: 110 },
    },
  },

  // Seated Chest-Supported H-Row Machine (اچ جفت نشسته با تکیه‌گاه سینه)
  seated_row_hrow: {
    start: {
      view: 'side',
      head: { x: 146, y: 54 },
      neck: { x: 150, y: 70 },
      shoulder: { x: 152, y: 80 },
      elbow: { x: 186, y: 88 },
      hand: { x: 222, y: 90 },
      hip: { x: 138, y: 132 },
      knee: { x: 178, y: 140 },
      ankle: { x: 180, y: 176 },
      arrowFrom: { x: 218, y: 90 },
      arrowTo: { x: 166, y: 96 },
      prop: 'chest_supported_hrow',
      activePoint: { x: 144, y: 90 },
    },
    mid: {
      view: 'side',
      head: { x: 146, y: 54 },
      neck: { x: 150, y: 70 },
      shoulder: { x: 150, y: 80 },
      elbow: { x: 126, y: 98 },
      hand: { x: 164, y: 98 },
      hip: { x: 138, y: 132 },
      knee: { x: 178, y: 140 },
      ankle: { x: 180, y: 176 },
      arrowFrom: { x: 166, y: 98 },
      arrowTo: { x: 218, y: 90 },
      prop: 'chest_supported_hrow',
      activePoint: { x: 142, y: 92 },
    },
  },

  tbar_row: {
    start: {
      view: 'side',
      head: { x: 212, y: 70 },
      neck: { x: 198, y: 78 },
      shoulder: { x: 188, y: 84 },
      elbow: { x: 196, y: 118 },
      hand: { x: 204, y: 148 },
      hip: { x: 136, y: 108 },
      knee: { x: 154, y: 144 },
      ankle: { x: 146, y: 178 },
      arrowFrom: { x: 212, y: 142 },
      arrowTo: { x: 194, y: 106 },
      prop: 'tbar_landmine',
      activePoint: { x: 168, y: 92 },
    },
    mid: {
      view: 'side',
      head: { x: 212, y: 70 },
      neck: { x: 198, y: 78 },
      shoulder: { x: 188, y: 84 },
      elbow: { x: 164, y: 78 },
      hand: { x: 182, y: 108 },
      hip: { x: 136, y: 108 },
      knee: { x: 154, y: 144 },
      ankle: { x: 146, y: 178 },
      arrowFrom: { x: 192, y: 108 },
      arrowTo: { x: 210, y: 144 },
      prop: 'tbar_landmine',
      activePoint: { x: 166, y: 90 },
    },
  },

  bent_over_db_row: {
    start: {
      view: 'side',
      head: { x: 222, y: 84 },
      neck: { x: 206, y: 90 },
      shoulder: { x: 194, y: 94 },
      elbow: { x: 194, y: 128 },
      hand: { x: 194, y: 160 },
      hip: { x: 138, y: 100 },
      knee: { x: 140, y: 142 },
      ankle: { x: 132, y: 178 },
      supportHand: { x: 212, y: 126 },
      supportKnee: { x: 152, y: 126 },
      arrowFrom: { x: 196, y: 154 },
      arrowTo: { x: 168, y: 112 },
      prop: 'one_arm_bench_row',
      activePoint: { x: 168, y: 96 },
    },
    mid: {
      view: 'side',
      head: { x: 222, y: 84 },
      neck: { x: 206, y: 90 },
      shoulder: { x: 194, y: 94 },
      elbow: { x: 158, y: 82 },
      hand: { x: 168, y: 114 },
      hip: { x: 138, y: 100 },
      knee: { x: 140, y: 142 },
      ankle: { x: 132, y: 178 },
      supportHand: { x: 212, y: 126 },
      supportKnee: { x: 152, y: 126 },
      arrowFrom: { x: 170, y: 114 },
      arrowTo: { x: 194, y: 156 },
      prop: 'one_arm_bench_row',
      activePoint: { x: 166, y: 94 },
    },
  },

  // Standing Cable Triceps Pushdown with Straight Bar (پشت بازو سیم‌کش میله صاف)
  machine_triceps_ext: {
    start: {
      view: 'side',
      head: { x: 138, y: 40 },
      neck: { x: 138, y: 56 },
      shoulder: { x: 138, y: 66 },
      elbow: { x: 144, y: 98 },
      hand: { x: 180, y: 88 },
      hip: { x: 134, y: 112 },
      knee: { x: 138, y: 146 },
      ankle: { x: 134, y: 178 },
      arrowFrom: { x: 188, y: 92 },
      arrowTo: { x: 172, y: 134 },
      prop: 'cable_high_pushdown',
      activePoint: { x: 142, y: 86 },
    },
    mid: {
      view: 'side',
      head: { x: 138, y: 40 },
      neck: { x: 138, y: 56 },
      shoulder: { x: 138, y: 66 },
      elbow: { x: 144, y: 98 },
      hand: { x: 156, y: 134 },
      hip: { x: 134, y: 112 },
      knee: { x: 138, y: 146 },
      ankle: { x: 134, y: 178 },
      arrowFrom: { x: 168, y: 134 },
      arrowTo: { x: 186, y: 92 },
      prop: 'cable_high_pushdown',
      activePoint: { x: 142, y: 86 },
    },
  },

  // Seated Overhead Single Dumbbell Extension (پشت بازو سوئیسی نشسته با یک دمبل)
  overhead_triceps_ext: {
    start: {
      view: 'side',
      head: { x: 164, y: 74 },
      neck: { x: 160, y: 88 },
      shoulder: { x: 158, y: 98 },
      elbow: { x: 160, y: 62 },
      hand: { x: 132, y: 82 },
      hip: { x: 158, y: 140 },
      knee: { x: 198, y: 142 },
      ankle: { x: 202, y: 178 },
      arrowFrom: { x: 136, y: 76 },
      arrowTo: { x: 162, y: 30 },
      prop: 'seated_overhead_db',
      activePoint: { x: 156, y: 78 },
    },
    mid: {
      view: 'side',
      head: { x: 164, y: 74 },
      neck: { x: 160, y: 88 },
      shoulder: { x: 158, y: 98 },
      elbow: { x: 160, y: 62 },
      hand: { x: 160, y: 26 },
      hip: { x: 158, y: 140 },
      knee: { x: 198, y: 142 },
      ankle: { x: 202, y: 178 },
      arrowFrom: { x: 162, y: 30 },
      arrowTo: { x: 136, y: 78 },
      prop: 'seated_overhead_db',
      activePoint: { x: 156, y: 76 },
    },
  },

  bench_dips: {
    start: {
      view: 'side',
      head: { x: 148, y: 54 },
      neck: { x: 146, y: 70 },
      shoulder: { x: 146, y: 80 },
      elbow: { x: 134, y: 104 },
      hand: { x: 134, y: 126 },
      hip: { x: 158, y: 124 },
      knee: { x: 204, y: 146 },
      ankle: { x: 244, y: 172 },
      arrowFrom: { x: 162, y: 120 },
      arrowTo: { x: 162, y: 152 },
      prop: 'bench_dips',
      activePoint: { x: 136, y: 94 },
    },
    mid: {
      view: 'side',
      head: { x: 148, y: 86 },
      neck: { x: 146, y: 102 },
      shoulder: { x: 146, y: 112 },
      elbow: { x: 118, y: 114 },
      hand: { x: 134, y: 126 },
      hip: { x: 158, y: 154 },
      knee: { x: 204, y: 156 },
      ankle: { x: 244, y: 172 },
      arrowFrom: { x: 162, y: 150 },
      arrowTo: { x: 162, y: 118 },
      prop: 'bench_dips',
      activePoint: { x: 128, y: 112 },
    },
  },

  back_extension: {
    start: {
      view: 'side',
      head: { x: 222, y: 134 },
      neck: { x: 214, y: 122 },
      shoulder: { x: 206, y: 112 },
      elbow: { x: 222, y: 126 },
      hand: { x: 206, y: 122 },
      hip: { x: 172, y: 96 },
      knee: { x: 138, y: 132 },
      ankle: { x: 106, y: 166 },
      arrowFrom: { x: 218, y: 118 },
      arrowTo: { x: 228, y: 60 },
      prop: 'roman_chair',
      activePoint: { x: 184, y: 100 },
    },
    mid: {
      view: 'side',
      head: { x: 238, y: 44 },
      neck: { x: 226, y: 54 },
      shoulder: { x: 216, y: 64 },
      elbow: { x: 226, y: 80 },
      hand: { x: 216, y: 74 },
      hip: { x: 172, y: 96 },
      knee: { x: 138, y: 132 },
      ankle: { x: 106, y: 166 },
      arrowFrom: { x: 230, y: 62 },
      arrowTo: { x: 218, y: 120 },
      prop: 'roman_chair',
      activePoint: { x: 188, y: 86 },
    },
  },

  // ================= DAY 3 =================
  leg_extension: {
    start: {
      view: 'side',
      head: { x: 124, y: 54 },
      neck: { x: 126, y: 70 },
      shoulder: { x: 128, y: 82 },
      elbow: { x: 136, y: 110 },
      hand: { x: 152, y: 126 },
      hip: { x: 134, y: 128 },
      knee: { x: 182, y: 128 },
      ankle: { x: 182, y: 172 },
      arrowFrom: { x: 192, y: 168 },
      arrowTo: { x: 230, y: 132 },
      prop: 'leg_ext_machine',
      activePoint: { x: 160, y: 124 },
    },
    mid: {
      view: 'side',
      head: { x: 124, y: 54 },
      neck: { x: 126, y: 70 },
      shoulder: { x: 128, y: 82 },
      elbow: { x: 136, y: 110 },
      hand: { x: 152, y: 126 },
      hip: { x: 134, y: 128 },
      knee: { x: 182, y: 128 },
      ankle: { x: 228, y: 126 },
      arrowFrom: { x: 228, y: 134 },
      arrowTo: { x: 192, y: 170 },
      prop: 'leg_ext_machine',
      activePoint: { x: 160, y: 122 },
    },
  },

  bodyweight_squat: {
    start: {
      view: 'side',
      head: { x: 166, y: 38 },
      neck: { x: 164, y: 54 },
      shoulder: { x: 164, y: 64 },
      elbow: { x: 174, y: 92 },
      hand: { x: 184, y: 112 },
      hip: { x: 160, y: 108 },
      knee: { x: 164, y: 144 },
      ankle: { x: 162, y: 178 },
      arrowFrom: { x: 140, y: 104 },
      arrowTo: { x: 126, y: 142 },
      prop: 'floor',
      activePoint: { x: 162, y: 126 },
    },
    mid: {
      view: 'side',
      head: { x: 182, y: 72 },
      neck: { x: 174, y: 86 },
      shoulder: { x: 168, y: 94 },
      elbow: { x: 202, y: 96 },
      hand: { x: 230, y: 92 },
      hip: { x: 130, y: 138 },
      knee: { x: 176, y: 136 },
      ankle: { x: 162, y: 178 },
      arrowFrom: { x: 126, y: 142 },
      arrowTo: { x: 146, y: 102 },
      prop: 'floor',
      activePoint: { x: 152, y: 138 },
    },
  },

  lying_leg_curl: {
    start: {
      view: 'side',
      head: { x: 244, y: 112 },
      neck: { x: 230, y: 120 },
      shoulder: { x: 218, y: 124 },
      elbow: { x: 232, y: 142 },
      hand: { x: 248, y: 142 },
      hip: { x: 170, y: 126 },
      knee: { x: 126, y: 136 },
      ankle: { x: 80, y: 138 },
      arrowFrom: { x: 80, y: 130 },
      arrowTo: { x: 126, y: 86 },
      prop: 'lying_curl_machine',
      activePoint: { x: 146, y: 126 },
    },
    mid: {
      view: 'side',
      head: { x: 244, y: 112 },
      neck: { x: 230, y: 120 },
      shoulder: { x: 218, y: 124 },
      elbow: { x: 232, y: 142 },
      hand: { x: 248, y: 142 },
      hip: { x: 170, y: 126 },
      knee: { x: 126, y: 136 },
      ankle: { x: 140, y: 92 },
      arrowFrom: { x: 132, y: 86 },
      arrowTo: { x: 82, y: 130 },
      prop: 'lying_curl_machine',
      activePoint: { x: 148, y: 126 },
    },
  },

  seated_calf_raise: {
    start: {
      view: 'side',
      head: { x: 124, y: 54 },
      neck: { x: 126, y: 70 },
      shoulder: { x: 128, y: 80 },
      elbow: { x: 148, y: 102 },
      hand: { x: 176, y: 114 },
      hip: { x: 130, y: 126 },
      knee: { x: 178, y: 130 },
      ankle: { x: 176, y: 178 },
      arrowFrom: { x: 204, y: 172 },
      arrowTo: { x: 204, y: 144 },
      prop: 'seated_calf_machine',
      activePoint: { x: 174, y: 156 },
    },
    mid: {
      view: 'side',
      head: { x: 124, y: 54 },
      neck: { x: 126, y: 70 },
      shoulder: { x: 128, y: 80 },
      elbow: { x: 148, y: 94 },
      hand: { x: 176, y: 100 },
      hip: { x: 130, y: 126 },
      knee: { x: 178, y: 114 },
      ankle: { x: 180, y: 158 },
      arrowFrom: { x: 204, y: 146 },
      arrowTo: { x: 204, y: 174 },
      prop: 'seated_calf_machine',
      activePoint: { x: 176, y: 144 },
    },
  },

  db_shoulder_press: {
    start: {
      view: 'front',
      seatedFront: true,
      head: { x: 170, y: 66 },
      neck: { x: 170, y: 82 },
      shoulder: { x: 146, y: 92 },
      shoulder2: { x: 194, y: 92 },
      elbow: { x: 116, y: 104 },
      hand: { x: 118, y: 72 },
      elbow2: { x: 224, y: 104 },
      hand2: { x: 222, y: 72 },
      hip: { x: 170, y: 140 },
      knee: { x: 146, y: 150 },
      ankle: { x: 144, y: 180 },
      arrowFrom: { x: 104, y: 72 },
      arrowTo: { x: 134, y: 30 },
      prop: 'front_seated_press',
      activePoint: { x: 146, y: 88 },
    },
    mid: {
      view: 'front',
      seatedFront: true,
      head: { x: 170, y: 66 },
      neck: { x: 170, y: 82 },
      shoulder: { x: 146, y: 92 },
      shoulder2: { x: 194, y: 92 },
      elbow: { x: 140, y: 58 },
      hand: { x: 144, y: 26 },
      elbow2: { x: 200, y: 58 },
      hand2: { x: 196, y: 26 },
      hip: { x: 170, y: 140 },
      knee: { x: 146, y: 150 },
      ankle: { x: 144, y: 180 },
      arrowFrom: { x: 134, y: 30 },
      arrowTo: { x: 104, y: 72 },
      prop: 'front_seated_press',
      activePoint: { x: 146, y: 86 },
    },
  },

  db_lateral_raise: {
    start: {
      view: 'front',
      seatedFront: false,
      head: { x: 170, y: 40 },
      neck: { x: 170, y: 56 },
      shoulder: { x: 148, y: 66 },
      shoulder2: { x: 192, y: 66 },
      elbow: { x: 138, y: 96 },
      hand: { x: 134, y: 126 },
      elbow2: { x: 202, y: 96 },
      hand2: { x: 206, y: 126 },
      hip: { x: 170, y: 114 },
      knee: { x: 156, y: 148 },
      ankle: { x: 154, y: 180 },
      arrowFrom: { x: 124, y: 120 },
      arrowTo: { x: 86, y: 74 },
      prop: 'front_standing_db',
      activePoint: { x: 144, y: 66 },
    },
    mid: {
      view: 'front',
      seatedFront: false,
      head: { x: 170, y: 40 },
      neck: { x: 170, y: 56 },
      shoulder: { x: 148, y: 66 },
      shoulder2: { x: 192, y: 66 },
      elbow: { x: 112, y: 70 },
      hand: { x: 80, y: 68 },
      elbow2: { x: 228, y: 70 },
      hand2: { x: 260, y: 68 },
      hip: { x: 170, y: 114 },
      knee: { x: 156, y: 148 },
      ankle: { x: 154, y: 180 },
      arrowFrom: { x: 86, y: 74 },
      arrowTo: { x: 124, y: 120 },
      prop: 'front_standing_db',
      activePoint: { x: 144, y: 66 },
    },
  },

  db_front_raise: {
    start: {
      view: 'side',
      head: { x: 144, y: 40 },
      neck: { x: 144, y: 56 },
      shoulder: { x: 144, y: 66 },
      elbow: { x: 146, y: 98 },
      hand: { x: 150, y: 126 },
      hip: { x: 144, y: 114 },
      knee: { x: 146, y: 148 },
      ankle: { x: 144, y: 180 },
      arrowFrom: { x: 160, y: 124 },
      arrowTo: { x: 212, y: 72 },
      prop: 'floor',
      activePoint: { x: 150, y: 68 },
    },
    mid: {
      view: 'side',
      head: { x: 144, y: 40 },
      neck: { x: 144, y: 56 },
      shoulder: { x: 144, y: 66 },
      elbow: { x: 178, y: 68 },
      hand: { x: 212, y: 66 },
      hip: { x: 144, y: 114 },
      knee: { x: 146, y: 148 },
      ankle: { x: 144, y: 180 },
      arrowFrom: { x: 212, y: 72 },
      arrowTo: { x: 160, y: 124 },
      prop: 'floor',
      activePoint: { x: 150, y: 68 },
    },
  },

  reverse_fly: {
    start: {
      view: 'front',
      seatedFront: true,
      head: { x: 170, y: 50 },
      neck: { x: 170, y: 66 },
      shoulder: { x: 146, y: 78 },
      shoulder2: { x: 194, y: 78 },
      elbow: { x: 142, y: 94 },
      hand: { x: 156, y: 84 },
      elbow2: { x: 198, y: 94 },
      hand2: { x: 184, y: 84 },
      hip: { x: 170, y: 132 },
      knee: { x: 146, y: 146 },
      ankle: { x: 144, y: 178 },
      arrowFrom: { x: 146, y: 84 },
      arrowTo: { x: 92, y: 78 },
      prop: 'front_reverse_pec_deck',
      activePoint: { x: 170, y: 82 },
    },
    mid: {
      view: 'front',
      seatedFront: true,
      head: { x: 170, y: 50 },
      neck: { x: 170, y: 66 },
      shoulder: { x: 146, y: 78 },
      shoulder2: { x: 194, y: 78 },
      elbow: { x: 108, y: 82 },
      hand: { x: 80, y: 76 },
      elbow2: { x: 232, y: 82 },
      hand2: { x: 260, y: 76 },
      hip: { x: 170, y: 132 },
      knee: { x: 146, y: 146 },
      ankle: { x: 144, y: 178 },
      arrowFrom: { x: 92, y: 78 },
      arrowTo: { x: 146, y: 84 },
      prop: 'front_reverse_pec_deck',
      activePoint: { x: 170, y: 82 },
    },
  },

  db_shrugs: {
    start: {
      view: 'front',
      seatedFront: false,
      head: { x: 170, y: 40 },
      neck: { x: 170, y: 56 },
      shoulder: { x: 146, y: 68 },
      shoulder2: { x: 194, y: 68 },
      elbow: { x: 142, y: 100 },
      hand: { x: 140, y: 130 },
      elbow2: { x: 198, y: 100 },
      hand2: { x: 200, y: 130 },
      hip: { x: 170, y: 114 },
      knee: { x: 156, y: 148 },
      ankle: { x: 154, y: 180 },
      arrowFrom: { x: 126, y: 74 },
      arrowTo: { x: 126, y: 52 },
      prop: 'front_standing_db',
      activePoint: { x: 170, y: 62 },
    },
    mid: {
      view: 'front',
      seatedFront: false,
      head: { x: 170, y: 40 },
      neck: { x: 170, y: 52 },
      shoulder: { x: 148, y: 54 },
      shoulder2: { x: 192, y: 54 },
      elbow: { x: 144, y: 86 },
      hand: { x: 142, y: 116 },
      elbow2: { x: 196, y: 86 },
      hand2: { x: 198, y: 116 },
      hip: { x: 170, y: 114 },
      knee: { x: 156, y: 148 },
      ankle: { x: 154, y: 180 },
      arrowFrom: { x: 126, y: 52 },
      arrowTo: { x: 126, y: 74 },
      prop: 'front_standing_db',
      activePoint: { x: 170, y: 54 },
    },
  },

  // Decline Bench Sit-Ups (دراز نشست روی میز شیب‌دار)
  crunches: {
    start: {
      view: 'side',
      head: { x: 96, y: 150 },
      neck: { x: 110, y: 146 },
      shoulder: { x: 122, y: 144 },
      elbow: { x: 142, y: 134 },
      hand: { x: 128, y: 136 },
      hip: { x: 172, y: 124 },
      knee: { x: 214, y: 98 },
      ankle: { x: 236, y: 126 },
      arrowFrom: { x: 108, y: 134 },
      arrowTo: { x: 148, y: 86 },
      prop: 'decline_ab_bench',
      activePoint: { x: 152, y: 134 },
    },
    mid: {
      view: 'side',
      head: { x: 146, y: 74 },
      neck: { x: 152, y: 88 },
      shoulder: { x: 158, y: 98 },
      elbow: { x: 178, y: 98 },
      hand: { x: 164, y: 96 },
      hip: { x: 172, y: 124 },
      knee: { x: 214, y: 98 },
      ankle: { x: 236, y: 126 },
      arrowFrom: { x: 150, y: 86 },
      arrowTo: { x: 110, y: 134 },
      prop: 'decline_ab_bench',
      activePoint: { x: 164, y: 114 },
    },
  },
};

function renderDumbbell(cx: number, cy: number, vertical = false) {
  if (vertical) {
    return (
      <g>
        <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
        <rect x={cx - 6} y={cy - 11} width="12" height="4.5" rx="1.5" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="0.8" />
        <rect x={cx - 6} y={cy + 6.5} width="12" height="4.5" rx="1.5" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="0.8" />
      </g>
    );
  }
  return (
    <g>
      <line x1={cx - 9} y1={cy} x2={cx + 9} y2={cy} stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
      <rect x={cx - 12} y={cy - 5.5} width="5" height="11" rx="1.5" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="0.8" />
      <rect x={cx + 7} y={cy - 5.5} width="5" height="11" rx="1.5" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="0.8" />
    </g>
  );
}

function renderProp(prop: PropType, pose: Pose, progress: number) {
  const frameStroke = '#475569';
  const padFill = '#1F2937';
  const padStroke = '#64748B';
  const floorLine = <line x1="28" y1="184" x2="312" y2="184" stroke="#2D3548" strokeWidth="2.5" strokeLinecap="round" />;

  switch (prop) {
    case 'floor':
      return floorLine;

    case 'flat_bench_barbell':
      return (
        <g>
          {floorLine}
          {/* Bench Rack Upright & J-Hook */}
          <line x1="126" y1="54" x2="126" y2="184" stroke={frameStroke} strokeWidth="5" strokeLinecap="round" />
          <path d="M126 70 L138 70 L138 64" fill="none" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          {/* Bench Pad & Legs */}
          <rect x="94" y="138" width="128" height="11" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="112" y1="149" x2="112" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="204" y1="149" x2="204" y2="184" stroke={frameStroke} strokeWidth="5" />
        </g>
      );

    case 'flat_bench_db':
      return (
        <g>
          {floorLine}
          <rect x="94" y="138" width="128" height="11" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="112" y1="149" x2="112" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="204" y1="149" x2="204" y2="184" stroke={frameStroke} strokeWidth="5" />
        </g>
      );

    case 'pec_deck_fly':
      return (
        <g>
          {floorLine}
          {/* Overhead Pec Deck Machine Frame */}
          <path d="M98 30 L242 30" stroke={frameStroke} strokeWidth="6" strokeLinecap="round" />
          <line x1="170" y1="30" x2="170" y2="184" stroke="#334155" strokeWidth="8" />
          {/* Weight stack behind center column */}
          <rect x="150" y="34" width="40" height="22" rx="3" fill="#18202F" stroke={frameStroke} strokeWidth="1.5" />
          {/* Centered Backrest Pad & Seat */}
          <rect x="156" y="64" width="28" height="58" rx="6" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <rect x="148" y="134" width="44" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          {/* Left & Right Overhead Pivots & Mechanical Pec Deck Arms */}
          <circle cx="116" cy="30" r="5" fill="#94A3B8" />
          <circle cx="224" cy="30" r="5" fill="#94A3B8" />
          <path
            d={`M116 30 L${pose.hand.x} 46 L${pose.hand.x} ${pose.hand.y + 14}`}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M224 30 L${pose.hand2?.x ?? 250} 46 L${pose.hand2?.x ?? 250} ${(pose.hand2?.y ?? 74) + 14}`}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Padded vertical handles */}
          <line
            x1={pose.hand.x}
            y1={pose.hand.y - 10}
            x2={pose.hand.x}
            y2={pose.hand.y + 12}
            stroke="#C8F135"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {pose.hand2 && (
            <line
              x1={pose.hand2.x}
              y1={pose.hand2.y - 10}
              x2={pose.hand2.x}
              y2={pose.hand2.y + 12}
              stroke="#C8F135"
              strokeWidth="5"
              strokeLinecap="round"
            />
          )}
        </g>
      );

    case 'incline_bench':
      return (
        <g>
          {floorLine}
          {/* Incline Backrest 30 deg */}
          <line x1="112" y1="88" x2="170" y2="142" stroke={padStroke} strokeWidth="11" strokeLinecap="round" />
          <line x1="112" y1="88" x2="170" y2="142" stroke={padFill} strokeWidth="7" strokeLinecap="round" />
          {/* Seat Pad */}
          <rect x="166" y="138" width="44" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          {/* Steel Legs & Support Strut */}
          <line x1="126" y1="106" x2="126" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="196" y1="148" x2="196" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="126" y1="166" x2="196" y2="166" stroke="#334155" strokeWidth="4" />
        </g>
      );

    case 'mechanical_chest_press': {
      // Weight stack rises as lever swings forward
      const stackLift = progress * 18;
      const pivotX = 148;
      const pivotY = 30;
      return (
        <g>
          {floorLine}
          {/* Rear Weight Stack Tower */}
          <rect x="64" y="34" width="44" height="150" rx="5" fill="#111622" stroke={frameStroke} strokeWidth="2.5" />
          {[0, 1, 2, 3, 4].map((idx) => (
            <rect
              key={idx}
              x="70"
              y={108 + idx * 11 - stackLift}
              width="32"
              height="7"
              rx="1.5"
              fill={idx === 0 ? '#C8F135' : '#334155'}
            />
          ))}
          {/* Overhead Mechanical Steel Boom */}
          <path d={`M86 34 L${pivotX} ${pivotY} L${pivotX - 18} 184`} fill="none" stroke={frameStroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Upright Backrest Pad & Seat */}
          <rect x="128" y="68" width="12" height="66" rx="5" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <rect x="134" y="138" width="54" height="11" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="158" y1="149" x2="158" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Foot assist bar */}
          <line x1="158" y1="176" x2="224" y2="176" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          {/* Solid Mechanical Pivoting Chest-Press Lever Arm */}
          <line
            x1={pivotX}
            y1={pivotY}
            x2={pose.hand.x + 8}
            y2={pose.hand.y}
            stroke="#94A3B8"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx={pivotX} cy={pivotY} r="6.5" fill="#1E293B" stroke="#C8F135" strokeWidth="2" />
          {/* Mechanical Grip Handle */}
          <line
            x1={pose.hand.x + 8}
            y1={pose.hand.y - 10}
            x2={pose.hand.x + 8}
            y2={pose.hand.y + 10}
            stroke="#C8F135"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case 'cable_low_curl': {
      const stackLift = progress * 22;
      return (
        <g>
          {floorLine}
          {/* Cable Stack Tower on Right */}
          <rect x="242" y="28" width="44" height="156" rx="5" fill="#111622" stroke={frameStroke} strokeWidth="2.5" />
          {[0, 1, 2, 3].map((idx) => (
            <rect
              key={idx}
              x="248"
              y={114 + idx * 11 - stackLift}
              width="32"
              height="7"
              rx="1.5"
              fill={idx === 0 ? '#C8F135' : '#334155'}
            />
          ))}
          {/* Low Pulley Wheel */}
          <circle cx="238" cy="172" r="7" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="238" cy="172" r="2" fill="#C8F135" />
          {/* Taut Steel Cable from LOW pulley to Curl Bar */}
          <line
            x1="238"
            y1="172"
            x2={pose.hand.x + 4}
            y2={pose.hand.y}
            stroke="#C8F135"
            strokeWidth="2"
            opacity="0.9"
          />
          {/* Straight/EZ Curl Handle */}
          <line
            x1={pose.hand.x - 4}
            y1={pose.hand.y - 6}
            x2={pose.hand.x + 8}
            y2={pose.hand.y + 6}
            stroke="#E2E8F0"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case 'preacher_bench':
      return (
        <g>
          {floorLine}
          {/* Scott Bench Base */}
          <line x1="104" y1="184" x2="218" y2="184" stroke={frameStroke} strokeWidth="5" strokeLinecap="round" />
          {/* Seat & Post */}
          <rect x="108" y="134" width="44" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="128" y1="144" x2="128" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Front Post & Angled 45 deg Preacher Pad */}
          <line x1="182" y1="112" x2="182" y2="184" stroke={frameStroke} strokeWidth="5.5" />
          <line x1="154" y1="84" x2="186" y2="118" stroke={padStroke} strokeWidth="13" strokeLinecap="round" />
          <line x1="154" y1="84" x2="186" y2="118" stroke={padFill} strokeWidth="9" strokeLinecap="round" />
          {/* Bar Rack Catch */}
          <path d="M182 134 L208 134 L208 128" fill="none" stroke={frameStroke} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );

    case 'standing_alt_db':
    case 'front_standing_db':
      return floorLine;

    case 'wrist_bench':
      return (
        <g>
          {floorLine}
          {/* Seat */}
          <rect x="98" y="136" width="46" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="120" y1="146" x2="120" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Horizontal Forearm Support Pad */}
          <rect x="154" y="120" width="48" height="11" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="178" y1="131" x2="178" y2="184" stroke={frameStroke} strokeWidth="5" />
        </g>
      );

    case 'captains_chair':
      return (
        <g>
          {floorLine}
          {/* Tall Vertical Tower Frame */}
          <line x1="132" y1="36" x2="132" y2="184" stroke={frameStroke} strokeWidth="6" strokeLinecap="round" />
          <line x1="132" y1="184" x2="206" y2="184" stroke={frameStroke} strokeWidth="5" strokeLinecap="round" />
          {/* Backrest Pad */}
          <rect x="134" y="54" width="12" height="58" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          {/* Forearm Armrest Pad & Grip Handle */}
          <rect x="144" y="88" width="46" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="188" y1="74" x2="188" y2="92" stroke="#C8F135" strokeWidth="4" strokeLinecap="round" />
          {/* Step-up pegs */}
          <line x1="122" y1="148" x2="132" y2="148" stroke="#64748B" strokeWidth="4" />
        </g>
      );

    case 'assisted_pullup': {
      // Counterweight drops as knee pad rises!
      const kneeY = pose.knee.y + 6;
      const counterShift = progress * 24;
      return (
        <g>
          {floorLine}
          {/* Main Pull-Up Frame */}
          <line x1="112" y1="24" x2="112" y2="184" stroke={frameStroke} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="112" y1="24" x2="236" y2="24" stroke={frameStroke} strokeWidth="5.5" strokeLinecap="round" />
          {/* Overhead Grip Bar */}
          <line x1="144" y1="34" x2="168" y2="34" stroke="#C8F135" strokeWidth="5" strokeLinecap="round" />
          <line x1="156" y1="24" x2="156" y2="34" stroke={frameStroke} strokeWidth="4" />
          {/* Counterweight Stack Tower on Right */}
          <rect x="234" y="24" width="44" height="160" rx="5" fill="#111622" stroke={frameStroke} strokeWidth="2.5" />
          {[0, 1, 2, 3].map((idx) => (
            <rect
              key={idx}
              x="240"
              y={78 + idx * 11 + counterShift}
              width="32"
              height="7"
              rx="1.5"
              fill={idx === 0 ? '#C8F135' : '#334155'}
            />
          ))}
          {/* Guide rail for moving knee pad */}
          <line x1="196" y1="76" x2="196" y2="184" stroke="#334155" strokeWidth="4" />
          {/* Cable linking knee platform to counterweight tower */}
          <path d={`M196 ${kneeY} L196 176 L234 176`} fill="none" stroke="#C8F135" strokeWidth="2" opacity="0.8" />
          {/* Moving Padded Knee Support Platform */}
          <rect x="132" y={kneeY} width="68" height="10" rx="4" fill="#1E293B" stroke="#C8F135" strokeWidth="1.8" />
        </g>
      );
    }

    case 'lat_pulldown_machine': {
      const stackLift = progress * 22;
      return (
        <g>
          {floorLine}
          {/* Tall Pulley Tower on Right */}
          <rect x="242" y="22" width="44" height="162" rx="5" fill="#111622" stroke={frameStroke} strokeWidth="2.5" />
          {[0, 1, 2, 3].map((idx) => (
            <rect
              key={idx}
              x="248"
              y={114 + idx * 11 - stackLift}
              width="32"
              height="7"
              rx="1.5"
              fill={idx === 0 ? '#C8F135' : '#334155'}
            />
          ))}
          {/* Overhead Boom & Pulley Wheel */}
          <line x1="184" y1="22" x2="260" y2="22" stroke={frameStroke} strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="186" cy="24" r="6.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
          {/* Vertical Cable to Lat Bar */}
          <line x1="186" y1="26" x2={pose.hand.x} y2={pose.hand.y} stroke="#C8F135" strokeWidth="2" />
          {/* Wide Angled Lat Bar */}
          <path
            d={`M${pose.hand.x - 16} ${pose.hand.y + 4} L${pose.hand.x} ${pose.hand.y} L${pose.hand.x + 16} ${pose.hand.y + 4}`}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Seat & Thigh Hold-Down Roller */}
          <rect x="134" y="142" width="48" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="158" y1="152" x2="158" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="204" y1="130" x2="204" y2="184" stroke={frameStroke} strokeWidth="4.5" />
          <circle cx="192" cy="130" r="8" fill={padFill} stroke={padStroke} strokeWidth="1.8" />
        </g>
      );
    }

    case 'chest_supported_hrow': {
      const pivotX = 248;
      const pivotY = 82;
      const stackLift = progress * 16;
      return (
        <g>
          {floorLine}
          {/* Front Weight Stack & Frame */}
          <rect x="248" y="34" width="40" height="150" rx="5" fill="#111622" stroke={frameStroke} strokeWidth="2.5" />
          {[0, 1, 2, 3].map((idx) => (
            <rect
              key={idx}
              x="253"
              y={114 + idx * 11 - stackLift}
              width="30"
              height="7"
              rx="1.5"
              fill={idx === 0 ? '#C8F135' : '#334155'}
            />
          ))}
          {/* Seat & Chest Support Pad */}
          <rect x="116" y="136" width="48" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="140" y1="146" x2="140" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Chest Support Post & Pad right against athlete chest */}
          <line x1="176" y1="118" x2="192" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="164" y1="74" x2="176" y2="118" stroke={padStroke} strokeWidth="12" strokeLinecap="round" />
          <line x1="164" y1="74" x2="176" y2="118" stroke={padFill} strokeWidth="8" strokeLinecap="round" />
          {/* Solid Pivoting Mechanical H-Row Lever Arm */}
          <line x1={pivotX} y1={pivotY} x2={pose.hand.x} y2={pose.hand.y} stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
          <circle cx={pivotX} cy={pivotY} r="6.5" fill="#1E293B" stroke="#C8F135" strokeWidth="2" />
          {/* Neutral Grip Handle */}
          <line
            x1={pose.hand.x}
            y1={pose.hand.y - 9}
            x2={pose.hand.x}
            y2={pose.hand.y + 9}
            stroke="#C8F135"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case 'tbar_landmine':
      return (
        <g>
          {floorLine}
          {/* Landmine Floor Pivot Anchor */}
          <rect x="74" y="172" width="22" height="12" rx="3" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <circle cx="86" cy="178" r="4" fill="#C8F135" />
          {/* Long Landmine Steel Bar passing through hands */}
          <line
            x1="86"
            y1="178"
            x2={pose.hand.x + 28}
            y2={pose.hand.y - 8}
            stroke="#94A3B8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Weight Plate near front of T-Bar */}
          <circle
            cx={pose.hand.x + 18}
            cy={pose.hand.y - 4}
            r="14"
            fill="#1E293B"
            stroke="#C8F135"
            strokeWidth="2.5"
          />
          <circle cx={pose.hand.x + 18} cy={pose.hand.y - 4} r="4" fill="#94A3B8" />
        </g>
      );

    case 'one_arm_bench_row':
      return (
        <g>
          {floorLine}
          {/* Flat Bench supporting knee + hand */}
          <rect x="128" y="128" width="106" height="11" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="144" y1="139" x2="144" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="218" y1="139" x2="218" y2="184" stroke={frameStroke} strokeWidth="5" />
        </g>
      );

    case 'cable_high_pushdown': {
      const stackLift = progress * 22;
      return (
        <g>
          {floorLine}
          {/* Cable Stack Tower on Right */}
          <rect x="242" y="24" width="44" height="160" rx="5" fill="#111622" stroke={frameStroke} strokeWidth="2.5" />
          {[0, 1, 2, 3].map((idx) => (
            <rect
              key={idx}
              x="248"
              y={114 + idx * 11 - stackLift}
              width="32"
              height="7"
              rx="1.5"
              fill={idx === 0 ? '#C8F135' : '#334155'}
            />
          ))}
          {/* High Overhead Boom & Pulley Wheel */}
          <line x1="184" y1="24" x2="260" y2="24" stroke={frameStroke} strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="186" cy="28" r="6.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
          {/* Taut Steel Cable from HIGH pulley down to Straight Bar */}
          <line x1="186" y1="30" x2={pose.hand.x + 6} y2={pose.hand.y} stroke="#C8F135" strokeWidth="2" />
          {/* Straight Pushdown Bar */}
          <line
            x1={pose.hand.x - 4}
            y1={pose.hand.y}
            x2={pose.hand.x + 14}
            y2={pose.hand.y}
            stroke="#E2E8F0"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case 'seated_overhead_db':
      return (
        <g>
          {floorLine}
          {/* Short-Back Seated Utility Bench */}
          <rect x="138" y="106" width="11" height="38" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <rect x="142" y="142" width="54" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="156" y1="152" x2="156" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="186" y1="152" x2="186" y2="184" stroke={frameStroke} strokeWidth="5" />
        </g>
      );

    case 'bench_dips':
      return (
        <g>
          {floorLine}
          {/* Sturdy Flat Bench behind hands */}
          <rect x="64" y="128" width="76" height="12" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="78" y1="140" x2="78" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="126" y1="140" x2="126" y2="184" stroke={frameStroke} strokeWidth="5" />
        </g>
      );

    case 'roman_chair':
      return (
        <g>
          {floorLine}
          {/* 45 deg Roman Chair Hyperextension Frame */}
          <line x1="94" y1="184" x2="212" y2="184" stroke={frameStroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="106" y1="176" x2="178" y2="108" stroke={frameStroke} strokeWidth="6" strokeLinecap="round" />
          <line x1="168" y1="120" x2="196" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Hip Support Pad */}
          <rect x="160" y="96" width="28" height="14" rx="5" transform="rotate(-40 174 103)" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          {/* Ankle Hook Roller */}
          <circle cx="104" cy="158" r="8" fill={padFill} stroke="#C8F135" strokeWidth="1.8" />
        </g>
      );

    case 'leg_ext_machine':
      return (
        <g>
          {floorLine}
          {/* Seat & Backrest */}
          <rect x="108" y="68" width="12" height="62" rx="5" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <rect x="116" y="132" width="70" height="11" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="130" y1="143" x2="130" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="176" y1="143" x2="176" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Side Handle */}
          <line x1="146" y1="126" x2="162" y2="126" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          {/* Knee Pivot Cam & Solid Pivoting Shin Lever Arm */}
          <line x1="184" y1="134" x2={pose.ankle.x + 4} y2={pose.ankle.y - 2} stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="184" cy="134" r="7" fill="#1E293B" stroke="#C8F135" strokeWidth="2" />
          {/* Front Ankle Roller Pad */}
          <circle cx={pose.ankle.x + 8} cy={pose.ankle.y - 4} r="7.5" fill={padFill} stroke="#C8F135" strokeWidth="1.8" />
        </g>
      );

    case 'lying_curl_machine':
      return (
        <g>
          {floorLine}
          {/* Prone Leg Curl Pad & Frame */}
          <line x1="134" y1="144" x2="238" y2="132" stroke={padStroke} strokeWidth="12" strokeLinecap="round" />
          <line x1="134" y1="144" x2="238" y2="132" stroke={padFill} strokeWidth="8" strokeLinecap="round" />
          <line x1="150" y1="144" x2="150" y2="184" stroke={frameStroke} strokeWidth="5" />
          <line x1="226" y1="136" x2="226" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Front Grips */}
          <line x1="242" y1="136" x2="256" y2="146" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          {/* Pivot Cam & Pivoting Hamstring Lever Arm */}
          <line x1="128" y1="142" x2={pose.ankle.x} y2={pose.ankle.y - 4} stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="128" cy="142" r="7" fill="#1E293B" stroke="#C8F135" strokeWidth="2" />
          {/* Rear Ankle Roller Pad */}
          <circle cx={pose.ankle.x - 4} cy={pose.ankle.y - 7} r="7.5" fill={padFill} stroke="#C8F135" strokeWidth="1.8" />
        </g>
      );

    case 'seated_calf_machine':
      return (
        <g>
          {floorLine}
          {/* Seat */}
          <rect x="108" y="130" width="46" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="130" y1="140" x2="130" y2="184" stroke={frameStroke} strokeWidth="5" />
          {/* Forefoot Raised Calf Block */}
          <rect x="180" y="168" width="22" height="16" rx="3" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          {/* Pivoting Knee Pad Lever & Weight Plate */}
          <line x1="130" y1="176" x2="226" y2={pose.knee.y - 6} stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          <rect x={pose.knee.x - 14} y={pose.knee.y - 16} width="26" height="11" rx="4" fill={padFill} stroke="#C8F135" strokeWidth="1.8" />
          <circle cx="226" cy={pose.knee.y - 6} r="12" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
        </g>
      );

    case 'front_seated_press':
      return (
        <g>
          {floorLine}
          {/* Centered Upright Bench Backrest & Seat */}
          <rect x="154" y="76" width="32" height="62" rx="6" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <rect x="144" y="142" width="52" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <line x1="170" y1="152" x2="170" y2="184" stroke={frameStroke} strokeWidth="6" />
        </g>
      );

    case 'front_reverse_pec_deck':
      return (
        <g>
          {floorLine}
          {/* Overhead Frame & Central Chest Support Pad */}
          <line x1="92" y1="30" x2="248" y2="30" stroke={frameStroke} strokeWidth="6" strokeLinecap="round" />
          <line x1="170" y1="30" x2="170" y2="184" stroke="#334155" strokeWidth="7" />
          <rect x="156" y="72" width="28" height="48" rx="6" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          <rect x="148" y="136" width="44" height="10" rx="4" fill={padFill} stroke={padStroke} strokeWidth="1.5" />
          {/* Twin Pivoting Lever Arms */}
          <circle cx="116" cy="30" r="5" fill="#94A3B8" />
          <circle cx="224" cy="30" r="5" fill="#94A3B8" />
          <line x1="116" y1="30" x2={pose.hand.x} y2={pose.hand.y} stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          {pose.hand2 && (
            <line x1="224" y1="30" x2={pose.hand2.x} y2={pose.hand2.y} stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          )}
          <circle cx={pose.hand.x} cy={pose.hand.y} r="4.5" fill="#C8F135" />
          {pose.hand2 && <circle cx={pose.hand2.x} cy={pose.hand2.y} r="4.5" fill="#C8F135" />}
        </g>
      );

    case 'decline_ab_bench':
      return (
        <g>
          {floorLine}
          {/* Decline Padded Bench Board sloping down from top-right to bottom-left */}
          <line x1="88" y1="162" x2="216" y2="112" stroke={padStroke} strokeWidth="13" strokeLinecap="round" />
          <line x1="88" y1="162" x2="216" y2="112" stroke={padFill} strokeWidth="9" strokeLinecap="round" />
          {/* Sturdy Front & Rear Frame Legs */}
          <line x1="100" y1="158" x2="94" y2="184" stroke={frameStroke} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="210" y1="114" x2="226" y2="184" stroke={frameStroke} strokeWidth="6" strokeLinecap="round" />
          <line x1="94" y1="184" x2="246" y2="184" stroke={frameStroke} strokeWidth="5" strokeLinecap="round" />
          {/* Elevated Knee & Ankle Lock Rollers */}
          <circle cx="214" cy="104" r="8" fill={padFill} stroke="#C8F135" strokeWidth="1.8" />
          <circle cx="242" cy="126" r="7" fill={padFill} stroke="#C8F135" strokeWidth="1.8" />
        </g>
      );
  }
}

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  exercise,
  lang,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [phase, setPhase] = useState<Phase>('start');
  const [progress, setProgress] = useState(0);

  const pair = MOTION_POSES[exercise.motionPattern] ?? MOTION_POSES.pushup;

  useEffect(() => {
    setProgress(0);
    setPhase('start');
    setIsPlaying(true);
  }, [exercise.id]);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let startTime: number | null = null;
    const cycleMs = 3400;

    const tick = (ts: number) => {
      if (startTime === null) startTime = ts;
      const elapsed = (ts - startTime) % cycleMs;
      const normalized = elapsed / cycleMs;
      const wave = normalized < 0.5 ? normalized * 2 : (1 - normalized) * 2;
      const eased = 0.5 - Math.cos(wave * Math.PI) / 2;
      setProgress(eased);

      if (normalized < 0.25) setPhase('start');
      else if (normalized < 0.65) setPhase('mid');
      else setPhase('end');

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, exercise.id]);

  const handleSelectPhase = (target: Phase) => {
    setIsPlaying(false);
    setPhase(target);
    if (target === 'start') setProgress(0);
    else if (target === 'mid') setProgress(1);
    else setProgress(0.18);
  };

  const pose = interpolatePose(pair.start, pair.mid, progress);

  const isAlternating = exercise.motionPattern === 'alt_db_curl';
  const phaseLabels: Record<Phase, { fa: string; en: string }> = {
    start: {
      fa: isAlternating ? 'دست راست بالا' : 'شروع',
      en: isAlternating ? 'Right Up' : 'Start',
    },
    mid: {
      fa: isAlternating ? 'دست چپ بالا' : 'اوج انقباض',
      en: isAlternating ? 'Left Up' : 'Peak',
    },
    end: {
      fa: isAlternating ? 'جابجایی نرم' : 'بازگشت',
      en: isAlternating ? 'Switch' : 'Return',
    },
  };

  const isDumbbellSingle =
    exercise.motionPattern === 'dumbbell_bench' ||
    exercise.motionPattern === 'incline_db_press' ||
    exercise.motionPattern === 'bent_over_db_row' ||
    exercise.motionPattern === 'db_front_raise' ||
    exercise.motionPattern === 'wrist_curl';

  const isOverheadSingleDb = exercise.motionPattern === 'overhead_triceps_ext';
  const isBarbell =
    exercise.motionPattern === 'barbell_bench' || exercise.motionPattern === 'preacher_curl';
  const isDualDumbbellFront =
    exercise.motionPattern === 'alt_db_curl' ||
    exercise.motionPattern === 'db_shoulder_press' ||
    exercise.motionPattern === 'db_lateral_raise' ||
    exercise.motionPattern === 'db_shrugs';

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0C0F16] ${
        compact ? 'p-2.5' : 'p-3.5 sm:p-4'
      }`}
    >
      {/* Compact Header */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#C8F135] shadow-[0_0_8px_#C8F135]" />
          <span className="truncate text-xs font-semibold text-zinc-200">
            {exercise.equipmentLabel[lang]}
          </span>
        </div>
        <span className="font-num shrink-0 rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
          {exercise.tempo.eccentric} · {exercise.tempo.pause} · {exercise.tempo.concentric}
        </span>
      </div>

      {/* Motion Stage */}
      <div className="relative overflow-hidden rounded-xl border border-white/6 bg-[#07090E]">
        <svg
          viewBox="0 0 340 202"
          className={`block w-full ${compact ? 'h-40' : 'h-48 sm:h-56'}`}
          role="img"
          aria-label={lang === 'fa' ? `نمایش حرکتی ${exercise.nameFa}` : `${exercise.nameEn} animation`}
        >
          <defs>
            <pattern id="gymGridClean" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#161C29" strokeWidth="0.7" />
            </pattern>
            <radialGradient id="musclePulse" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#C8F135" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#C8F135" stopOpacity="0" />
            </radialGradient>
            <marker
              id="forceArrow"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#C8F135" />
            </marker>
          </defs>

          <rect width="340" height="202" fill="url(#gymGridClean)" />

          {/* Machine / Equipment Layer */}
          {renderProp(pose.prop, pose, progress)}

          {/* Working Muscle Pulse Glow */}
          <circle cx={pose.activePoint.x} cy={pose.activePoint.y} r="22" fill="url(#musclePulse)" />

          {/* Movement Direction Arrow */}
          <line
            x1={pose.arrowFrom.x}
            y1={pose.arrowFrom.y}
            x2={pose.arrowTo.x}
            y2={pose.arrowTo.y}
            stroke="#C8F135"
            strokeWidth="2.2"
            strokeDasharray="4 3"
            markerEnd="url(#forceArrow)"
            opacity="0.85"
          />

          {/* ================= FRONT-FACING ATHLETE ================= */}
          {pose.view === 'front' ? (
            <g>
              {/* Legs */}
              {pose.seatedFront ? (
                <g stroke="#94A3B8" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
                  {/* Left & Right seated thighs + shins */}
                  <line x1={pose.hip.x - 11} y1={pose.hip.y} x2={pose.knee.x} y2={pose.knee.y} />
                  <line x1={pose.knee.x} y1={pose.knee.y} x2={pose.ankle.x} y2={pose.ankle.y} />
                  <line x1={pose.hip.x + 11} y1={pose.hip.y} x2={340 - pose.knee.x} y2={pose.knee.y} />
                  <line x1={340 - pose.knee.x} y1={pose.knee.y} x2={340 - pose.ankle.x} y2={pose.ankle.y} />
                </g>
              ) : (
                <g stroke="#94A3B8" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1={pose.hip.x - 11} y1={pose.hip.y} x2={pose.knee.x} y2={pose.knee.y} />
                  <line x1={pose.knee.x} y1={pose.knee.y} x2={pose.ankle.x} y2={pose.ankle.y} />
                  <line x1={pose.hip.x + 11} y1={pose.hip.y} x2={340 - pose.knee.x} y2={pose.knee.y} />
                  <line x1={340 - pose.knee.x} y1={pose.knee.y} x2={340 - pose.ankle.x} y2={pose.ankle.y} />
                </g>
              )}

              {/* Symmetrical Torso */}
              <path
                d={`M ${pose.shoulder.x} ${pose.shoulder.y} L ${pose.shoulder2?.x ?? 194} ${pose.shoulder2?.y ?? pose.shoulder.y} L ${pose.hip.x + 14} ${pose.hip.y} L ${pose.hip.x - 14} ${pose.hip.y} Z`}
                fill="#1E293B"
                stroke="#E2E8F0"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Neck & Head */}
              <line x1={pose.neck.x} y1={pose.neck.y} x2={pose.neck.x} y2={pose.shoulder.y} stroke="#E2E8F0" strokeWidth="5" />
              <circle cx={pose.head.x} cy={pose.head.y} r="10.5" fill="#0C0F16" stroke="#F8FAFC" strokeWidth="3" />

              {/* Left Arm */}
              <polyline
                points={`${pose.shoulder.x},${pose.shoulder.y} ${pose.elbow.x},${pose.elbow.y} ${pose.hand.x},${pose.hand.y}`}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Right Arm */}
              {pose.shoulder2 && pose.elbow2 && pose.hand2 && (
                <polyline
                  points={`${pose.shoulder2.x},${pose.shoulder2.y} ${pose.elbow2.x},${pose.elbow2.y} ${pose.hand2.x},${pose.hand2.y}`}
                  fill="none"
                  stroke="#F8FAFC"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Dual Dumbbells */}
              {isDualDumbbellFront && (
                <>
                  {renderDumbbell(pose.hand.x, pose.hand.y)}
                  {pose.hand2 && renderDumbbell(pose.hand2.x, pose.hand2.y)}
                </>
              )}

              {/* Joint Dots */}
              {[pose.shoulder, pose.shoulder2, pose.elbow, pose.elbow2, pose.hand, pose.hand2]
                .filter((pt): pt is Point => Boolean(pt))
                .map((pt, i) => (
                  <circle key={i} cx={pt.x} cy={pt.y} r="3.2" fill="#C8F135" />
                ))}
            </g>
          ) : (
            /* ================= SIDE-PROFILE ATHLETE ================= */
            <g>
              {/* Optional Bracing Arm & Knee (e.g. One-Arm Dumbbell Row) */}
              {pose.supportHand && pose.supportKnee && (
                <g stroke="#475569" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1={pose.shoulder.x} y1={pose.shoulder.y} x2={pose.supportHand.x} y2={pose.supportHand.y} />
                  <line x1={pose.hip.x} y1={pose.hip.y} x2={pose.supportKnee.x} y2={pose.supportKnee.y} />
                </g>
              )}

              {/* Leg */}
              <polyline
                points={`${pose.hip.x},${pose.hip.y} ${pose.knee.x},${pose.knee.y} ${pose.ankle.x},${pose.ankle.y}`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Foot */}
              <line
                x1={pose.ankle.x - 4}
                y1={pose.ankle.y}
                x2={pose.ankle.x + 12}
                y2={pose.ankle.y}
                stroke="#94A3B8"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Torso */}
              <line
                x1={pose.hip.x}
                y1={pose.hip.y}
                x2={pose.shoulder.x}
                y2={pose.shoulder.y}
                stroke="#E2E8F0"
                strokeWidth="9.5"
                strokeLinecap="round"
              />
              <line
                x1={pose.shoulder.x}
                y1={pose.shoulder.y}
                x2={pose.neck.x}
                y2={pose.neck.y}
                stroke="#E2E8F0"
                strokeWidth="5.5"
                strokeLinecap="round"
              />

              {/* Head */}
              <circle cx={pose.head.x} cy={pose.head.y} r="10.5" fill="#0C0F16" stroke="#F8FAFC" strokeWidth="3" />

              {/* Primary Working Arm */}
              <polyline
                points={`${pose.shoulder.x},${pose.shoulder.y} ${pose.elbow.x},${pose.elbow.y} ${pose.hand.x},${pose.hand.y}`}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Dynamic Free Weights */}
              {isBarbell && (
                <g>
                  <circle cx={pose.hand.x} cy={pose.hand.y} r="14" fill="#1E293B" stroke="#C8F135" strokeWidth="2.5" />
                  <circle cx={pose.hand.x} cy={pose.hand.y} r="4.5" fill="#94A3B8" />
                </g>
              )}
              {isDumbbellSingle && renderDumbbell(pose.hand.x, pose.hand.y)}
              {isOverheadSingleDb && renderDumbbell(pose.hand.x, pose.hand.y, true)}

              {/* Joint Dots */}
              {[pose.shoulder, pose.elbow, pose.hand, pose.hip, pose.knee].map((pt, i) => (
                <circle key={i} cx={pt.x} cy={pt.y} r="3.2" fill="#C8F135" />
              ))}
            </g>
          )}
        </svg>

        {/* Subtle Phase Tag */}
        <div className="pointer-events-none absolute bottom-2 start-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-[#C8F135] backdrop-blur-sm">
          {phaseLabels[phase][lang]}
        </div>
      </div>

      {/* Sleek Compact Controls */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-white/8 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/14 active:scale-95"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5 text-[#C8F135]" /> : <Play className="h-3.5 w-3.5 text-[#C8F135]" />}
          <span>{isPlaying ? (lang === 'fa' ? 'توقف' : 'Pause') : lang === 'fa' ? 'پخش' : 'Play'}</span>
        </button>

        <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl bg-[#131722] p-1">
          {(['start', 'mid', 'end'] as Phase[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSelectPhase(p)}
              className={`min-h-[30px] rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                phase === p
                  ? 'bg-[#C8F135] text-[#0A0B0E]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {phaseLabels[p][lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
