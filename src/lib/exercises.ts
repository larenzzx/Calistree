import type { ExerciseNode } from './types';

export const exercises: ExerciseNode[] = [
  // === PUSH PATTERN ===
  {
    id: 'push-wall',
    name: 'Wall Push-up',
    description: 'Stand facing a wall at arm length. Lean forward and push yourself away using your upper body.',
    movementPattern: 'push',
    difficultyLevel: 1,
    prerequisiteId: null,
    targetReps: 15,
    targetSets: 3,
    formCues: ['Keep your body in a straight line', 'Control the descent', 'Push through your palms']
  },
  {
    id: 'push-incline',
    name: 'Incline Push-up',
    description: 'Place your hands on an elevated surface (bench, table) and perform push-ups with your feet on the ground.',
    movementPattern: 'push',
    difficultyLevel: 2,
    prerequisiteId: 'push-wall',
    targetReps: 12,
    targetSets: 3,
    formCues: ['Tuck your elbows to a 45-degree angle', 'Touch your chest to the platform', 'Keep core engaged']
  },
  {
    id: 'push-knee',
    name: 'Knee Push-up',
    description: 'Perform push-ups on the floor with your knees resting on the ground to reduce bodyweight resistance.',
    movementPattern: 'push',
    difficultyLevel: 3,
    prerequisiteId: 'push-incline',
    targetReps: 12,
    targetSets: 3,
    formCues: ['Maintain a straight line from knees to head', 'Do not let your hips sag', 'Full range of motion']
  },
  {
    id: 'push-regular',
    name: 'Full Push-up',
    description: 'Standard floor push-ups. Supported on toes and hands, lowering your chest close to the ground.',
    movementPattern: 'push',
    difficultyLevel: 4,
    prerequisiteId: 'push-knee',
    targetReps: 15,
    targetSets: 3,
    formCues: ['Screw your hands into the floor', 'Squeeze your glutes and core', 'Push all the way up to active shoulders']
  },
  {
    id: 'push-diamond',
    name: 'Diamond Push-up',
    description: 'Perform push-ups with hands close together, forming a diamond shape with index fingers and thumbs to target triceps.',
    movementPattern: 'push',
    difficultyLevel: 5,
    prerequisiteId: 'push-regular',
    targetReps: 12,
    targetSets: 3,
    formCues: ['Bring the diamond shape to your center chest', 'Keep elbows close to your sides', 'Maintain strict body alignment']
  },
  {
    id: 'push-archer',
    name: 'Archer Push-up',
    description: 'Spread hands wide, shifting your bodyweight to one arm while extending the opposite arm straight out to the side.',
    movementPattern: 'push',
    difficultyLevel: 6,
    prerequisiteId: 'push-diamond',
    targetReps: 8,
    targetSets: 3,
    formCues: ['One arm remains completely straight', 'Rotate body slightly as you descend to one side', 'Alternate sides or complete a set on one arm']
  },
  {
    id: 'push-onearm',
    name: 'One-Arm Push-up',
    description: 'Spread your feet wide and place one hand behind your back, performing push-ups entirely with one arm.',
    movementPattern: 'push',
    difficultyLevel: 7,
    prerequisiteId: 'push-archer',
    targetReps: 5,
    targetSets: 3,
    formCues: ['Keep your shoulders square to the floor', 'Spread feet wide for balance', 'Push with maximum tension']
  },

  // === PULL PATTERN ===
  {
    id: 'pull-scapular',
    name: 'Scapular Pull',
    description: 'Hang from a bar and pull your shoulder blades down and back without bending your arms.',
    movementPattern: 'pull',
    difficultyLevel: 1,
    prerequisiteId: null,
    targetReps: 12,
    targetSets: 3,
    formCues: ['Keep arms completely straight', 'Initiate the movement solely from your shoulders', 'Hold the top contract for 2 seconds']
  },
  {
    id: 'pull-incline-row',
    name: 'Incline Row',
    description: 'Lean back under a high bar or suspension straps and pull your chest to your hands at an incline.',
    movementPattern: 'pull',
    difficultyLevel: 2,
    prerequisiteId: 'pull-scapular',
    targetReps: 12,
    targetSets: 3,
    formCues: ['Pull with your elbows', 'Keep your body rigid as a board', 'Squeeze shoulder blades at the top']
  },
  {
    id: 'pull-horizontal-row',
    name: 'Horizontal Row',
    description: 'Under a waist-high bar, hang horizontally and pull your chest up to meet the bar.',
    movementPattern: 'pull',
    difficultyLevel: 3,
    prerequisiteId: 'pull-incline-row',
    targetReps: 10,
    targetSets: 3,
    formCues: ['Keep your hips elevated', 'Pull bar to lower chest', 'Lower under control']
  },
  {
    id: 'pull-negative',
    name: 'Negative Pull-up',
    description: 'Jump or step up so your chin is above the bar, then lower yourself as slowly as possible (5-10s duration).',
    movementPattern: 'pull',
    difficultyLevel: 4,
    prerequisiteId: 'pull-horizontal-row',
    targetReps: 6,
    targetSets: 3,
    formCues: ['Spend at least 5 seconds descending', 'Maintain tension through the shoulder blades', 'Do not drop suddenly at the bottom']
  },
  {
    id: 'pull-regular',
    name: 'Full Pull-up',
    description: 'Hang with straight arms, pull your body up until your chin clears the bar, and lower slowly.',
    movementPattern: 'pull',
    difficultyLevel: 5,
    prerequisiteId: 'pull-negative',
    targetReps: 8,
    targetSets: 3,
    formCues: ['Start from a dead hang', 'Pull elbows down into your back pockets', 'Avoid kicking or swinging (kipping)']
  },
  {
    id: 'pull-l-sit',
    name: 'L-Sit Pull-up',
    description: 'Perform pull-ups while holding your legs straight out in front of you at a 90-degree angle.',
    movementPattern: 'pull',
    difficultyLevel: 6,
    prerequisiteId: 'pull-regular',
    targetReps: 6,
    targetSets: 3,
    formCues: ['Keep knees completely straight', 'Maintain 90-degree hip angle', 'Full range pull-ups']
  },
  {
    id: 'pull-muscleup',
    name: 'Bar Muscle-up',
    description: 'Pull yourself explosively and transition over the bar, finishing with a dip to full arm extension.',
    movementPattern: 'pull',
    difficultyLevel: 7,
    prerequisiteId: 'pull-l-sit',
    targetReps: 4,
    targetSets: 3,
    formCues: ['Pull explosively over the bar', 'Drive elbows backward over the bar', 'Push up out of the dip']
  },

  // === SQUAT PATTERN ===
  {
    id: 'squat-assisted',
    name: 'Assisted Squat',
    description: 'Squat down while holding onto a stable object (doorframe, pole, TRX) to assist with balance and depth.',
    movementPattern: 'squat',
    difficultyLevel: 1,
    prerequisiteId: null,
    targetReps: 15,
    targetSets: 3,
    formCues: ['Keep chest up', 'Drive knees outward', 'Sit back as if sitting in a chair']
  },
  {
    id: 'squat-regular',
    name: 'Air Squat',
    description: 'Perform free bodyweight squats. Lower hips below knee level and stand back up.',
    movementPattern: 'squat',
    difficultyLevel: 2,
    prerequisiteId: 'squat-assisted',
    targetReps: 20,
    targetSets: 3,
    formCues: ['Keep weight in your heels and mid-foot', 'Knees trace in line with toes', 'Achieve full depth (crease of hip below knee)']
  },
  {
    id: 'squat-wide',
    name: 'Sumo Squat',
    description: 'Squat with a stance wider than shoulder width and toes pointed outwards to target inner thighs and glutes.',
    movementPattern: 'squat',
    difficultyLevel: 3,
    prerequisiteId: 'squat-regular',
    targetReps: 15,
    targetSets: 3,
    formCues: ['Keep torso upright', 'Push knees far out', 'Squeeze glutes at the top']
  },
  {
    id: 'squat-close',
    name: 'Close Stance Squat',
    description: 'Perform squats with feet touching. Demands more ankle mobility and quad strength.',
    movementPattern: 'squat',
    difficultyLevel: 4,
    prerequisiteId: 'squat-wide',
    targetReps: 15,
    targetSets: 3,
    formCues: ['Keep knees together', 'Ensure heels stay flat on the ground', 'Maintain spinal alignment']
  },
  {
    id: 'squat-archer',
    name: 'Cossack Squat',
    description: 'Squat deeply to one side while keeping the opposite leg straight and heel on the ground, toes pointed up.',
    movementPattern: 'squat',
    difficultyLevel: 5,
    prerequisiteId: 'squat-close',
    targetReps: 10,
    targetSets: 3,
    formCues: ['Keep the heel of the bending leg flat', 'Point toes of the straight leg to the ceiling', 'Alternate sides or do straight sets']
  },
  {
    id: 'squat-pistol-assisted',
    name: 'Assisted Pistol Squat',
    description: 'Perform a single-leg squat while lightly holding onto a strap or vertical bar for stability.',
    movementPattern: 'squat',
    difficultyLevel: 6,
    prerequisiteId: 'squat-archer',
    targetReps: 8,
    targetSets: 3,
    formCues: ['Keep the extended leg off the floor', 'Drive through the heel of the standing leg', 'Use minimal arm assistance']
  },
  {
    id: 'squat-pistol',
    name: 'Pistol Squat',
    description: 'Perform a full, unassisted single-leg squat, holding the non-working leg straight out in front.',
    movementPattern: 'squat',
    difficultyLevel: 7,
    prerequisiteId: 'squat-pistol-assisted',
    targetReps: 5,
    targetSets: 3,
    formCues: ['Hold arms forward for balance', 'Squat all the way down until hamstring rests on calf', 'Maintain a strong foot arch']
  },

  // === HINGE PATTERN ===
  {
    id: 'hinge-glutebridge',
    name: 'Glute Bridge',
    description: 'Lie on your back with knees bent, feet flat. Drive hips upward, contracting glutes and hamstrings.',
    movementPattern: 'hinge',
    difficultyLevel: 1,
    prerequisiteId: null,
    targetReps: 20,
    targetSets: 3,
    formCues: ['Squeeze glutes hard at the top', 'Keep ribs down (do not hyperextend lower back)', 'Drive through your heels']
  },
  {
    id: 'hinge-single-glutebridge',
    name: 'Single-Leg Glute Bridge',
    description: 'Perform a glute bridge with one leg lifted off the ground, placing all weight on the working leg.',
    movementPattern: 'hinge',
    difficultyLevel: 2,
    prerequisiteId: 'hinge-glutebridge',
    targetReps: 12,
    targetSets: 3,
    formCues: ['Keep hips level throughout the movement', 'Drive knee of the lifted leg to the ceiling', 'Extend hip fully']
  },
  {
    id: 'hinge-sl-deadlift',
    name: 'Single-Leg Romanian Deadlift',
    description: 'Stand on one leg, hinge at the hips, sending your opposite leg straight back while keeping back flat. Return to stand.',
    movementPattern: 'hinge',
    difficultyLevel: 3,
    prerequisiteId: 'hinge-single-glutebridge',
    targetReps: 10,
    targetSets: 3,
    formCues: ['Keep hips square to the floor', 'Maintain a micro-bend in the standing knee', 'Hinge from the hips, not the spine']
  },
  {
    id: 'hinge-harop',
    name: 'Harop Curl Negative',
    description: 'Kneel with feet anchored. Lower your torso slowly using hamstrings to control descent, catching yourself with hands.',
    movementPattern: 'hinge',
    difficultyLevel: 4,
    prerequisiteId: 'hinge-sl-deadlift',
    targetReps: 6,
    targetSets: 3,
    formCues: ['Hinge slightly at the hips to control load', 'Descend as slowly as possible', 'Push off the ground to return']
  },
  {
    id: 'hinge-bridge-hold',
    name: 'Bridge Hold',
    description: 'From your back, place hands by ears and feet flat. Push up into a full back bridge, holding the position.',
    movementPattern: 'hinge',
    difficultyLevel: 5,
    prerequisiteId: 'hinge-harop',
    targetReps: 30, // seconds hold
    targetSets: 3,
    formCues: ['Push shoulders over hands', 'Extend legs as much as possible', 'Breathe comfortably']
  },
  {
    id: 'hinge-nordic-curl',
    name: 'Nordic Hamstring Curl',
    description: 'Kneel with feet anchored. Keeping a straight line from knee to shoulder, lower yourself to floor and curl back up.',
    movementPattern: 'hinge',
    difficultyLevel: 6,
    prerequisiteId: 'hinge-bridge-hold',
    targetReps: 5,
    targetSets: 3,
    formCues: ['Maintain straight hip alignment', 'Use minimal push off the ground', 'Contract hamstrings hard to pull up']
  },

  // === CORE PATTERN ===
  {
    id: 'core-plank',
    name: 'Forearm Plank',
    description: 'Support body on forearms and toes, keeping a straight line and hollow body posture.',
    movementPattern: 'core',
    difficultyLevel: 1,
    prerequisiteId: null,
    targetReps: 45, // seconds hold
    targetSets: 3,
    formCues: ['Pike hips slightly rather than letting them sag', 'Perform a posterior pelvic tilt', 'Protract your scapula (push floor away)']
  },
  {
    id: 'core-sideplank',
    name: 'Side Plank',
    description: 'Support body on one forearm and outer edge of one foot, holding hips high in a side line.',
    movementPattern: 'core',
    difficultyLevel: 2,
    prerequisiteId: 'core-plank',
    targetReps: 35, // seconds hold per side
    targetSets: 3,
    formCues: ['Keep hips high', 'Ensure shoulder is directly over elbow', 'Squeeze side obliques']
  },
  {
    id: 'core-hollowbody',
    name: 'Hollow Body Hold',
    description: 'Lie on back. Lift legs and shoulder blades off floor, pressing lower back flat into the ground.',
    movementPattern: 'core',
    difficultyLevel: 3,
    prerequisiteId: 'core-sideplank',
    targetReps: 30, // seconds hold
    targetSets: 3,
    formCues: ['Press lower back firmly into the floor (no gap)', 'Keep arms by ears and legs straight', 'Squeeze thighs together']
  },
  {
    id: 'core-knee-raise',
    name: 'Hanging Knee Raise',
    description: 'Hang from a bar and raise knees up to chest height, compression of abs.',
    movementPattern: 'core',
    difficultyLevel: 4,
    prerequisiteId: 'core-hollowbody',
    targetReps: 12,
    targetSets: 3,
    formCues: ['Do not swing your body', 'Pull knees high, curling the pelvis up', 'Lower slowly to a dead hang']
  },
  {
    id: 'core-leg-raise',
    name: 'Hanging Leg Raise',
    description: 'Hang from a bar and lift straight legs until toes touch the bar or reach a 90-degree angle.',
    movementPattern: 'core',
    difficultyLevel: 5,
    prerequisiteId: 'core-knee-raise',
    targetReps: 8,
    targetSets: 3,
    formCues: ['Keep knees locked straight', 'Control the descent (avoid swinging)', 'Squeeze abs at the top']
  },
  {
    id: 'core-dragonflag',
    name: 'Dragon Flag Negative',
    description: 'Lie on bench, grip behind head. Raise body straight up, then lower body in a rigid line as slowly as possible.',
    movementPattern: 'core',
    difficultyLevel: 6,
    prerequisiteId: 'core-leg-raise',
    targetReps: 5,
    targetSets: 3,
    formCues: ['Keep straight line from shoulders to toes', 'Rest weight on upper back/shoulders, not neck', 'Only lower as far as you can control']
  },
  {
    id: 'core-l-sit',
    name: 'L-Sit Hold',
    description: 'Support body on hands on floor or parallel bars, holding legs straight out at a 90-degree angle.',
    movementPattern: 'core',
    difficultyLevel: 7,
    prerequisiteId: 'core-dragonflag',
    targetReps: 15, // seconds hold
    targetSets: 3,
    formCues: ['Push shoulders down (depress scapula)', 'Keep hips pushed forward', 'Squeeze quads to lock knees']
  }
];
