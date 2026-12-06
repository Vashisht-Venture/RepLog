// ============================================================================
// RepLog — Built-In Exercise Encyclopedia (175 Exercises)
// ============================================================================

export const MUSCLE_GROUPS = [
  "All", "Chest", "Back", "Shoulders", "Biceps", "Triceps",
  "Forearms", "Quads", "Hamstrings", "Glutes", "Calves",
  "Abs & Core", "Full Body", "Cardio"
];

export const EQUIPMENT_TYPES = [
  "All", "Barbell", "Dumbbell", "Cable", "Machine", "Bodyweight",
  "Kettlebell", "EZ-Bar", "Smith Machine", "Trap Bar", "Resistance Band"
];

export const BUILTIN_EXERCISES = [
  {
    "id": "barbell-bench-press",
    "name": "Barbell Bench Press",
    "muscle": "Chest",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Retract shoulder blades, arch upper back slightly, lower bar to mid-chest, drive feet into floor.",
    "custom": false
  },
  {
    "id": "incline-barbell-bench-press",
    "name": "Incline Barbell Bench Press",
    "muscle": "Chest",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Set bench to 30 degrees, lower bar to upper chest below collarbone, press straight up.",
    "custom": false
  },
  {
    "id": "decline-barbell-bench-press",
    "name": "Decline Barbell Bench Press",
    "muscle": "Chest",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Secure legs, lower bar to lower chest/sternum, press with controlled lockouts.",
    "custom": false
  },
  {
    "id": "dumbbell-bench-press",
    "name": "Dumbbell Bench Press",
    "muscle": "Chest",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Keep wrists stacked over elbows, lower dumbbells to chest level, press slightly inward.",
    "custom": false
  },
  {
    "id": "incline-dumbbell-press",
    "name": "Incline Dumbbell Press",
    "muscle": "Chest",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "30-45 degree incline, control eccentric stretch, drive dumbbells up without clanging.",
    "custom": false
  },
  {
    "id": "decline-dumbbell-press",
    "name": "Decline Dumbbell Press",
    "muscle": "Chest",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "Keep elbows tucked ~45 degrees, squeeze lower pecs at the top.",
    "custom": false
  },
  {
    "id": "dumbbell-flyes",
    "name": "Dumbbell Chest Flyes",
    "muscle": "Chest",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Maintain a slight bend in elbows, arc arms wide until deep chest stretch, hug together.",
    "custom": false
  },
  {
    "id": "incline-dumbbell-flyes",
    "name": "Incline Dumbbell Flyes",
    "muscle": "Chest",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Focus on upper-chest stretch at bottom and controlled squeeze at top.",
    "custom": false
  },
  {
    "id": "cable-crossover",
    "name": "Cable Crossover (High-to-Low)",
    "muscle": "Chest",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Step forward for tension, lean slightly, bring handles down and across lower chest.",
    "custom": false
  },
  {
    "id": "low-to-high-cable-fly",
    "name": "Low-to-High Cable Fly",
    "muscle": "Chest",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Set pulleys at bottom, sweep arms upward to eye level to target upper chest.",
    "custom": false
  },
  {
    "id": "mid-cable-fly",
    "name": "Standing Mid-Cable Fly",
    "muscle": "Chest",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Set pulleys at shoulder height, sweep handles forward in a hugging motion.",
    "custom": false
  },
  {
    "id": "pec-deck-machine",
    "name": "Pec Deck / Machine Fly",
    "muscle": "Chest",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Adjust seat so handles align with mid-chest, keep shoulders back, squeeze center.",
    "custom": false
  },
  {
    "id": "chest-press-machine",
    "name": "Seated Machine Chest Press",
    "muscle": "Chest",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Keep back flat on pad, press handles forward without shrugging shoulders.",
    "custom": false
  },
  {
    "id": "smith-machine-bench-press",
    "name": "Smith Machine Bench Press",
    "muscle": "Chest",
    "equipment": "Smith Machine",
    "difficulty": "Beginner",
    "cues": "Align mid-chest directly under bar path, control descent, drive explosively.",
    "custom": false
  },
  {
    "id": "push-ups",
    "name": "Push-Ups",
    "muscle": "Chest",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Rigid plank body line, hands slightly wider than shoulders, chest touches floor.",
    "custom": false
  },
  {
    "id": "incline-push-ups",
    "name": "Incline Push-Ups",
    "muscle": "Chest",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Hands elevated on bench/box, keep core braced and elbows at 45 degrees.",
    "custom": false
  },
  {
    "id": "decline-push-ups",
    "name": "Decline Push-Ups",
    "muscle": "Chest",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Feet elevated on bench to emphasize upper chest and anterior delts.",
    "custom": false
  },
  {
    "id": "chest-dips",
    "name": "Chest Dips (Forward Lean)",
    "muscle": "Chest",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Lean torso forward 30 degrees, flare elbows slightly, descend until shoulders below elbows.",
    "custom": false
  },
  {
    "id": "svend-press",
    "name": "Svend Press",
    "muscle": "Chest",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Press weight plates together with palms at chest height, extend straight out while squeezing.",
    "custom": false
  },
  {
    "id": "landmine-chest-press",
    "name": "Landmine Chest Press",
    "muscle": "Chest",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Kneel or stand, press barbell end up and forward with tight core.",
    "custom": false
  },
  {
    "id": "conventional-deadlift",
    "name": "Conventional Deadlift",
    "muscle": "Back",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Bar over mid-foot, hinge hips, neutral spine, brace core, push floor away with legs.",
    "custom": false
  },
  {
    "id": "sumo-deadlift",
    "name": "Sumo Deadlift",
    "muscle": "Back",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Wide stance, toes pointed out, grip inside knees, keep chest tall and drive hips through.",
    "custom": false
  },
  {
    "id": "trap-bar-deadlift",
    "name": "Trap Bar / Hex Bar Deadlift",
    "muscle": "Back",
    "equipment": "Trap Bar",
    "difficulty": "Intermediate",
    "cues": "Stand centered inside frame, neutral grip, drive straight up keeping torso upright.",
    "custom": false
  },
  {
    "id": "barbell-bent-over-row",
    "name": "Barbell Bent-Over Row",
    "muscle": "Back",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Hinge torso ~45 degrees, pull bar toward lower ribs/navel, squeeze shoulder blades.",
    "custom": false
  },
  {
    "id": "pendlay-row",
    "name": "Pendlay Row",
    "muscle": "Back",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Torso parallel to floor, pull explosively from dead stop on floor each rep.",
    "custom": false
  },
  {
    "id": "t-bar-row",
    "name": "T-Bar Row",
    "muscle": "Back",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Straddle bar or use chest-supported station, pull handle to sternum keeping back flat.",
    "custom": false
  },
  {
    "id": "pull-ups",
    "name": "Pull-Ups (Overhand)",
    "muscle": "Back",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Grip slightly wider than shoulders, pull chest to bar, full dead-hang stretch at bottom.",
    "custom": false
  },
  {
    "id": "chin-ups",
    "name": "Chin-Ups (Underhand)",
    "muscle": "Back",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Shoulder-width supinated grip, drive elbows down toward ribs, full extension.",
    "custom": false
  },
  {
    "id": "neutral-grip-pull-ups",
    "name": "Neutral-Grip Pull-Ups",
    "muscle": "Back",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Palms facing each other, shoulder-friendly pull emphasizing lats and brachialis.",
    "custom": false
  },
  {
    "id": "lat-pulldown-wide",
    "name": "Wide-Grip Lat Pulldown",
    "muscle": "Back",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Lean back slightly, pull bar to upper chest, drive elbows down and back.",
    "custom": false
  },
  {
    "id": "lat-pulldown-close",
    "name": "Close-Grip / V-Bar Lat Pulldown",
    "muscle": "Back",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Use V-handle, pull to sternum while keeping elbows tight to sides.",
    "custom": false
  },
  {
    "id": "single-arm-dumbbell-row",
    "name": "Single-Arm Dumbbell Row",
    "muscle": "Back",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Support hand and knee on bench, pull dumbbell toward hip pocket\u2014not straight up.",
    "custom": false
  },
  {
    "id": "chest-supported-dumbbell-row",
    "name": "Chest-Supported Dumbbell Row",
    "muscle": "Back",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Lie face-down on 30-degree incline bench, row both dumbbells to eliminate momentum.",
    "custom": false
  },
  {
    "id": "seated-cable-row",
    "name": "Seated Cable Row",
    "muscle": "Back",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Keep torso upright, pull handle to stomach, pause 1 second with shoulder blades pinched.",
    "custom": false
  },
  {
    "id": "straight-arm-lat-pulldown",
    "name": "Straight-Arm Cable Pulldown",
    "muscle": "Back",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Hinge slightly, keep arms nearly straight, sweep bar down to thighs using lats.",
    "custom": false
  },
  {
    "id": "single-arm-cable-row",
    "name": "Single-Arm Cable Row",
    "muscle": "Back",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Rotate slightly at stretch, pull elbow back past torso and squeeze lat.",
    "custom": false
  },
  {
    "id": "meadows-row",
    "name": "Meadows Row",
    "muscle": "Back",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Stand perpendicular to landmine sleeve, pull with overhand grip for deep lat stretch.",
    "custom": false
  },
  {
    "id": "inverted-row",
    "name": "Inverted Row (Bodyweight)",
    "muscle": "Back",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Hang beneath barbell or rings, keep body rigid, pull chest to bar.",
    "custom": false
  },
  {
    "id": "rack-pull",
    "name": "Rack Pull",
    "muscle": "Back",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Set bar on safeties at knee height, pull to lockout focusing on upper back and traps.",
    "custom": false
  },
  {
    "id": "back-extension",
    "name": "Back Extension / Hyperextension",
    "muscle": "Back",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Hinge at hips over pad, rise to neutral spine without hyperextending lower back.",
    "custom": false
  },
  {
    "id": "dumbbell-pullover",
    "name": "Dumbbell Pullover",
    "muscle": "Back",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "Lie across bench, lower dumbbell behind head with slight elbow bend, pull over chest.",
    "custom": false
  },
  {
    "id": "machine-high-row",
    "name": "Machine High Row / Iso-Lateral Row",
    "muscle": "Back",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Keep chest pinned to pad, drive elbows back and squeeze mid-back.",
    "custom": false
  },
  {
    "id": "overhead-barbell-press",
    "name": "Standing Overhead Barbell Press (OHP)",
    "muscle": "Shoulders",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Brace glutes and core, press bar vertically past face, lock out directly over midfoot.",
    "custom": false
  },
  {
    "id": "seated-barbell-overhead-press",
    "name": "Seated Barbell Shoulder Press",
    "muscle": "Shoulders",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Back supported upright, lower bar to chin/collarbone level, press smoothly.",
    "custom": false
  },
  {
    "id": "seated-dumbbell-shoulder-press",
    "name": "Seated Dumbbell Shoulder Press",
    "muscle": "Shoulders",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Keep elbows slightly forward of torso (scapular plane), press overhead cleanly.",
    "custom": false
  },
  {
    "id": "arnold-press",
    "name": "Arnold Press",
    "muscle": "Shoulders",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "Start palms facing you at chin level, rotate palms outward as you press overhead.",
    "custom": false
  },
  {
    "id": "push-press",
    "name": "Barbell Push Press",
    "muscle": "Shoulders",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Shallow knee dip, drive explosively through legs to launch bar overhead.",
    "custom": false
  },
  {
    "id": "dumbbell-lateral-raise",
    "name": "Dumbbell Lateral Raise",
    "muscle": "Shoulders",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Slight elbow bend, raise arms to shoulder height in scapular plane, control descent.",
    "custom": false
  },
  {
    "id": "cable-lateral-raise",
    "name": "Single-Arm Cable Lateral Raise",
    "muscle": "Shoulders",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Set pulley at wrist height, pull across body for constant side-delt tension.",
    "custom": false
  },
  {
    "id": "machine-lateral-raise",
    "name": "Machine Lateral Raise",
    "muscle": "Shoulders",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Drive through elbows against pads, pause briefly at parallel.",
    "custom": false
  },
  {
    "id": "dumbbell-front-raise",
    "name": "Dumbbell Front Raise",
    "muscle": "Shoulders",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Raise dumbbells to shoulder height with neutral or pronated grip, avoid swinging.",
    "custom": false
  },
  {
    "id": "cable-face-pull",
    "name": "Cable Face Pull",
    "muscle": "Shoulders",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Rope at upper-chest height, pull toward forehead while externally rotating hands.",
    "custom": false
  },
  {
    "id": "reverse-pec-deck",
    "name": "Reverse Pec Deck (Rear Delt Fly)",
    "muscle": "Shoulders",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Chest against pad, sweep arms wide using rear delts without shrugging traps.",
    "custom": false
  },
  {
    "id": "bent-over-rear-delt-fly",
    "name": "Bent-Over Dumbbell Rear Delt Fly",
    "muscle": "Shoulders",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Hinge torso near parallel, raise dumbbells outward with thumbs slightly down.",
    "custom": false
  },
  {
    "id": "upright-row-barbell",
    "name": "Barbell / EZ-Bar Upright Row",
    "muscle": "Shoulders",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Shoulder-width grip, pull elbows up and out to chest height.",
    "custom": false
  },
  {
    "id": "barbell-shrugs",
    "name": "Barbell Shrugs",
    "muscle": "Shoulders",
    "equipment": "Barbell",
    "difficulty": "Beginner",
    "cues": "Elevate shoulders straight toward ears, hold 1 second at top, lower fully.",
    "custom": false
  },
  {
    "id": "dumbbell-shrugs",
    "name": "Dumbbell Shrugs",
    "muscle": "Shoulders",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Arms at sides, shrug straight up without rolling shoulders.",
    "custom": false
  },
  {
    "id": "pike-push-ups",
    "name": "Pike Push-Ups",
    "muscle": "Shoulders",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Hips high in inverted V, lower head forward of hands, press back up.",
    "custom": false
  },
  {
    "id": "handstand-push-ups",
    "name": "Wall Handstand Push-Ups",
    "muscle": "Shoulders",
    "equipment": "Bodyweight",
    "difficulty": "Advanced",
    "cues": "Kick up against wall, brace core, lower head softly to floor/pad, press to lockout.",
    "custom": false
  },
  {
    "id": "landmine-single-arm-press",
    "name": "Single-Arm Landmine Press",
    "muscle": "Shoulders",
    "equipment": "Barbell",
    "difficulty": "Beginner",
    "cues": "Half-kneeling or standing, press barbell sleeve along natural arc.",
    "custom": false
  },
  {
    "id": "barbell-bicep-curl",
    "name": "Barbell Bicep Curl",
    "muscle": "Biceps",
    "equipment": "Barbell",
    "difficulty": "Beginner",
    "cues": "Elbows pinned near sides, curl bar up without swinging torso, slow eccentric.",
    "custom": false
  },
  {
    "id": "ez-bar-curl",
    "name": "EZ-Bar Bicep Curl",
    "muscle": "Biceps",
    "equipment": "EZ-Bar",
    "difficulty": "Beginner",
    "cues": "Angled grip reduces wrist strain; full extension at bottom, peak squeeze at top.",
    "custom": false
  },
  {
    "id": "dumbbell-bicep-curl",
    "name": "Alternating Dumbbell Curl",
    "muscle": "Biceps",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Supinate wrist (pinky up) as you curl, control downward phase.",
    "custom": false
  },
  {
    "id": "hammer-curl",
    "name": "Dumbbell Hammer Curl",
    "muscle": "Biceps",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Neutral palms-facing grip targeting brachialis and brachioradialis.",
    "custom": false
  },
  {
    "id": "incline-dumbbell-curl",
    "name": "Incline Dumbbell Curl",
    "muscle": "Biceps",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "45-degree incline bench puts long head of biceps in deep stretch; keep elbows back.",
    "custom": false
  },
  {
    "id": "preacher-curl-ez",
    "name": "EZ-Bar Preacher Curl",
    "muscle": "Biceps",
    "equipment": "EZ-Bar",
    "difficulty": "Beginner",
    "cues": "Upper arms flat on pad, lower almost to full extension, curl cleanly.",
    "custom": false
  },
  {
    "id": "concentration-curl",
    "name": "Concentration Curl",
    "muscle": "Biceps",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Brace elbow against inner thigh, curl with strict isolation and squeeze.",
    "custom": false
  },
  {
    "id": "cable-bicep-curl",
    "name": "Standing Cable Bicep Curl",
    "muscle": "Biceps",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Straight or EZ attachment on low pulley for constant tension throughout ROM.",
    "custom": false
  },
  {
    "id": "rope-hammer-curl",
    "name": "Cable Rope Hammer Curl",
    "muscle": "Biceps",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Keep elbows tucked, pull rope ends slightly apart at peak contraction.",
    "custom": false
  },
  {
    "id": "bayesian-cable-curl",
    "name": "Bayesian Cable Curl",
    "muscle": "Biceps",
    "equipment": "Cable",
    "difficulty": "Intermediate",
    "cues": "Face away from low pulley, arm behind torso for maximum stretched-position tension.",
    "custom": false
  },
  {
    "id": "spider-curl",
    "name": "Spider Curl",
    "muscle": "Biceps",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "Chest supported on incline bench, arms hang vertically, zero momentum.",
    "custom": false
  },
  {
    "id": "zottman-curl",
    "name": "Zottman Curl",
    "muscle": "Biceps",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "Curl up with palms up, rotate to palms down at top, lower slowly.",
    "custom": false
  },
  {
    "id": "reverse-barbell-curl",
    "name": "Reverse-Grip Barbell Curl",
    "muscle": "Biceps",
    "equipment": "Barbell",
    "difficulty": "Beginner",
    "cues": "Pronated overhand grip targeting brachioradialis and forearm extensors.",
    "custom": false
  },
  {
    "id": "machine-bicep-curl",
    "name": "Machine Bicep Curl",
    "muscle": "Biceps",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Align elbows with machine pivot axis, curl smoothly through full range.",
    "custom": false
  },
  {
    "id": "cable-tricep-pushdown",
    "name": "Cable Tricep Pushdown (Straight/V-Bar)",
    "muscle": "Triceps",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Pin elbows to ribs, extend forearms fully downward, control upward return.",
    "custom": false
  },
  {
    "id": "cable-rope-pushdown",
    "name": "Cable Rope Tricep Pushdown",
    "muscle": "Triceps",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Pull rope handles apart at the bottom for strong lateral head contraction.",
    "custom": false
  },
  {
    "id": "ez-bar-skull-crushers",
    "name": "EZ-Bar Skull Crushers",
    "muscle": "Triceps",
    "equipment": "EZ-Bar",
    "difficulty": "Intermediate",
    "cues": "Angle upper arms slightly back, lower bar behind forehead, extend cleanly.",
    "custom": false
  },
  {
    "id": "dumbbell-skull-crushers",
    "name": "Dumbbell Skull Crushers",
    "muscle": "Triceps",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Neutral grip, lower dumbbells beside ears, extend arms without flaring elbows.",
    "custom": false
  },
  {
    "id": "overhead-cable-tricep-extension",
    "name": "Overhead Cable Tricep Extension",
    "muscle": "Triceps",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Face away from pulley, lean forward, extend rope overhead for deep long-head stretch.",
    "custom": false
  },
  {
    "id": "overhead-dumbbell-extension",
    "name": "Seated Overhead Dumbbell Extension",
    "muscle": "Triceps",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Hold one dumbbell with both hands behind head, keep elbows tucked in.",
    "custom": false
  },
  {
    "id": "close-grip-bench-press",
    "name": "Close-Grip Bench Press",
    "muscle": "Triceps",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Hands shoulder-width apart, keep elbows tucked tight to ribs, press powerfully.",
    "custom": false
  },
  {
    "id": "tricep-dips-parallel",
    "name": "Parallel Bar Tricep Dips",
    "muscle": "Triceps",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Keep torso upright and elbows close to body, descend to 90 degrees.",
    "custom": false
  },
  {
    "id": "bench-dips",
    "name": "Bench Dips",
    "muscle": "Triceps",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Hands on bench behind you, lower hips vertically close to bench edge.",
    "custom": false
  },
  {
    "id": "diamond-push-ups",
    "name": "Diamond Push-Ups",
    "muscle": "Triceps",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Index fingers and thumbs form a diamond under chest, keep elbows close.",
    "custom": false
  },
  {
    "id": "dumbbell-tricep-kickback",
    "name": "Dumbbell Tricep Kickback",
    "muscle": "Triceps",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Hinge torso, lock upper arm parallel to floor, extend elbow to full straightness.",
    "custom": false
  },
  {
    "id": "single-arm-cable-pushdown",
    "name": "Single-Arm Cable Tricep Pushdown",
    "muscle": "Triceps",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Underhand or neutral grip without attachment, focus on strict isolation.",
    "custom": false
  },
  {
    "id": "jm-press",
    "name": "JM Press",
    "muscle": "Triceps",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Hybrid of close-grip bench and skull crusher; lower bar toward chin/neck, press up.",
    "custom": false
  },
  {
    "id": "barbell-wrist-curl",
    "name": "Barbell Wrist Curl",
    "muscle": "Forearms",
    "equipment": "Barbell",
    "difficulty": "Beginner",
    "cues": "Rest forearms on bench or thighs palms up, let bar roll to fingers, curl wrists up.",
    "custom": false
  },
  {
    "id": "reverse-wrist-curl",
    "name": "Reverse Wrist Curl",
    "muscle": "Forearms",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Forearms resting palms down, extend wrists upward to train extensors.",
    "custom": false
  },
  {
    "id": "farmers-walk",
    "name": "Farmer's Walk / Carry",
    "muscle": "Forearms",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Hold heavy dumbbells or handles, walk tall with braced core and packed shoulders.",
    "custom": false
  },
  {
    "id": "dead-hang",
    "name": "Bar Dead Hang",
    "muscle": "Forearms",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Hang from pull-up bar with full grip, relax shoulders or engage scapulae for time.",
    "custom": false
  },
  {
    "id": "plate-pinch-hold",
    "name": "Weight Plate Pinch Hold",
    "muscle": "Forearms",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Pinch two smooth plates together with fingers and thumb for grip endurance.",
    "custom": false
  },
  {
    "id": "wrist-roller",
    "name": "Wrist Roller",
    "muscle": "Forearms",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Hold arms extended forward, roll weight up and down slowly with both hands.",
    "custom": false
  },
  {
    "id": "barbell-back-squat",
    "name": "Barbell Back Squat",
    "muscle": "Quads",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Brace core, break at hips and knees simultaneously, hit parallel or deeper, drive up.",
    "custom": false
  },
  {
    "id": "barbell-front-squat",
    "name": "Barbell Front Squat",
    "muscle": "Quads",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Bar on front delts, elbows high, upright torso for maximum quad emphasis.",
    "custom": false
  },
  {
    "id": "goblet-squat",
    "name": "Dumbbell Goblet Squat",
    "muscle": "Quads",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Hold dumbbell vertically at chest, sit between knees with upright torso.",
    "custom": false
  },
  {
    "id": "hack-squat-machine",
    "name": "Hack Squat Machine",
    "muscle": "Quads",
    "equipment": "Machine",
    "difficulty": "Intermediate",
    "cues": "Feet lower on sled for deeper knee flexion, keep lower back flat against pad.",
    "custom": false
  },
  {
    "id": "leg-press-45",
    "name": "45-Degree Leg Press",
    "muscle": "Quads",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Feet shoulder-width, lower sled until knees reach ~90-100 degrees without butt lifting.",
    "custom": false
  },
  {
    "id": "bulgarian-split-squat",
    "name": "Bulgarian Split Squat",
    "muscle": "Quads",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "Rear foot elevated on bench, drop back knee toward floor, drive through front foot.",
    "custom": false
  },
  {
    "id": "walking-lunges",
    "name": "Dumbbell Walking Lunges",
    "muscle": "Quads",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Controlled stride length, back knee lightly kisses floor, drive upright.",
    "custom": false
  },
  {
    "id": "reverse-lunges",
    "name": "Reverse Lunges",
    "muscle": "Quads",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Step backward smoothly, knee-friendly alternative with strong quad and glute control.",
    "custom": false
  },
  {
    "id": "barbell-lunges",
    "name": "Barbell Static Lunges",
    "muscle": "Quads",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Bar across upper back, keep torso vertical, descend straight down.",
    "custom": false
  },
  {
    "id": "leg-extension-machine",
    "name": "Seated Leg Extension",
    "muscle": "Quads",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Align knee joint with machine pivot, extend to full lockout, pause 1 second.",
    "custom": false
  },
  {
    "id": "pendulum-squat",
    "name": "Pendulum Squat",
    "muscle": "Quads",
    "equipment": "Machine",
    "difficulty": "Intermediate",
    "cues": "Control deep knee bend through arc, explosive drive out of bottom.",
    "custom": false
  },
  {
    "id": "smith-machine-squat",
    "name": "Smith Machine Squat",
    "muscle": "Quads",
    "equipment": "Smith Machine",
    "difficulty": "Beginner",
    "cues": "Feet slightly forward of bar for vertical torso and heavy quad bias.",
    "custom": false
  },
  {
    "id": "sissy-squat",
    "name": "Sissy Squat",
    "muscle": "Quads",
    "equipment": "Bodyweight",
    "difficulty": "Advanced",
    "cues": "Rise onto toes, drive knees far forward while leaning torso back in straight line.",
    "custom": false
  },
  {
    "id": "step-ups",
    "name": "Weighted Step-Ups",
    "muscle": "Quads",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Drive strictly through elevated leg without pushing off trailing foot.",
    "custom": false
  },
  {
    "id": "pistol-squat",
    "name": "Pistol Squat (Single-Leg)",
    "muscle": "Quads",
    "equipment": "Bodyweight",
    "difficulty": "Advanced",
    "cues": "Extend non-working leg forward, descend fully on one leg, stand cleanly.",
    "custom": false
  },
  {
    "id": "wall-sit",
    "name": "Isometric Wall Sit",
    "muscle": "Quads",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Back flat against wall, thighs parallel to floor, hold for time.",
    "custom": false
  },
  {
    "id": "zercher-squat",
    "name": "Zercher Squat",
    "muscle": "Quads",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Cradle barbell in crooks of elbows, keep chest proud and core locked tight.",
    "custom": false
  },
  {
    "id": "belt-squat",
    "name": "Belt Squat",
    "muscle": "Quads",
    "equipment": "Machine",
    "difficulty": "Intermediate",
    "cues": "Zero spinal loading; sink deep between hips and drive through quads.",
    "custom": false
  },
  {
    "id": "romanian-deadlift-barbell",
    "name": "Barbell Romanian Deadlift (RDL)",
    "muscle": "Hamstrings",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Soft knee bend, push hips straight back keeping bar shaved against thighs, feel stretch.",
    "custom": false
  },
  {
    "id": "dumbbell-rdl",
    "name": "Dumbbell Romanian Deadlift",
    "muscle": "Hamstrings",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Keep dumbbells close to shins, hinge hips back with flat spine, squeeze glutes up.",
    "custom": false
  },
  {
    "id": "stiff-leg-deadlift",
    "name": "Stiff-Legged Deadlift",
    "muscle": "Hamstrings",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Minimal knee bend, lower bar from floor or rack focusing on deep hamstring tension.",
    "custom": false
  },
  {
    "id": "lying-leg-curl",
    "name": "Lying Leg Curl Machine",
    "muscle": "Hamstrings",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Keep hips pressed firmly into pad as you curl heels toward glutes.",
    "custom": false
  },
  {
    "id": "seated-leg-curl",
    "name": "Seated Leg Curl Machine",
    "muscle": "Hamstrings",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Lock lap pad snugly over thighs for greater hamstring stretch and contraction.",
    "custom": false
  },
  {
    "id": "standing-leg-curl",
    "name": "Single-Leg Standing Curl",
    "muscle": "Hamstrings",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Isolate each hamstring independently to fix side-to-side imbalances.",
    "custom": false
  },
  {
    "id": "nordic-hamstring-curl",
    "name": "Nordic Hamstring Curl",
    "muscle": "Hamstrings",
    "equipment": "Bodyweight",
    "difficulty": "Advanced",
    "cues": "Anchor ankles, lower torso as slowly as possible keeping hips extended.",
    "custom": false
  },
  {
    "id": "good-morning",
    "name": "Barbell Good Morning",
    "muscle": "Hamstrings",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Bar on upper back, hinge hips backward with braced core until torso near parallel.",
    "custom": false
  },
  {
    "id": "single-leg-rdl",
    "name": "Single-Leg Dumbbell RDL",
    "muscle": "Hamstrings",
    "equipment": "Dumbbell",
    "difficulty": "Intermediate",
    "cues": "Hinge on one leg while extending free leg behind for balance and hip stability.",
    "custom": false
  },
  {
    "id": "glute-ham-raise",
    "name": "Glute-Ham Raise (GHR)",
    "muscle": "Hamstrings",
    "equipment": "Bodyweight",
    "difficulty": "Advanced",
    "cues": "Drive knees into pad, hinge and curl torso upright using hamstrings and glutes.",
    "custom": false
  },
  {
    "id": "swiss-ball-hamstring-curl",
    "name": "Stability Ball Hamstring Curl",
    "muscle": "Hamstrings",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Bridge hips up with heels on ball, roll ball toward glutes keeping hips high.",
    "custom": false
  },
  {
    "id": "barbell-hip-thrust",
    "name": "Barbell Hip Thrust",
    "muscle": "Glutes",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Upper back on bench, shins vertical at top, drive hips to full extension with posterior pelvic tilt.",
    "custom": false
  },
  {
    "id": "glute-bridge",
    "name": "Barbell / Bodyweight Glute Bridge",
    "muscle": "Glutes",
    "equipment": "Barbell",
    "difficulty": "Beginner",
    "cues": "Lie on floor, knees bent, drive through heels and squeeze glutes hard at top.",
    "custom": false
  },
  {
    "id": "cable-glute-kickback",
    "name": "Cable Glute Kickback",
    "muscle": "Glutes",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Ankle strap on low pulley, extend leg straight back without arching lower back.",
    "custom": false
  },
  {
    "id": "hip-abduction-machine",
    "name": "Seated Hip Abduction Machine",
    "muscle": "Glutes",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Push knees outward against pads, pause at peak abduction to target glute medius.",
    "custom": false
  },
  {
    "id": "hip-adduction-machine",
    "name": "Seated Hip Adduction Machine",
    "muscle": "Glutes",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Squeeze pads inward smoothly to strengthen inner thighs/adductors.",
    "custom": false
  },
  {
    "id": "kettlebell-swing",
    "name": "Kettlebell Swing",
    "muscle": "Glutes",
    "equipment": "Kettlebell",
    "difficulty": "Intermediate",
    "cues": "Explosive hip hinge (not a squat), snap hips forward to float bell to chest height.",
    "custom": false
  },
  {
    "id": "cable-pull-through",
    "name": "Cable Pull-Through",
    "muscle": "Glutes",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Face away from low pulley with rope between legs, hinge hips and snap forward.",
    "custom": false
  },
  {
    "id": "frog-pumps",
    "name": "Frog Pumps",
    "muscle": "Glutes",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Soles of feet together, knees flared out, pump hips up rapidly for glute burn.",
    "custom": false
  },
  {
    "id": "curtsy-lunge",
    "name": "Dumbbell Curtsy Lunge",
    "muscle": "Glutes",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Step back and diagonally across behind front leg to load glute medius.",
    "custom": false
  },
  {
    "id": "banded-clamshells",
    "name": "Resistance Band Clamshells",
    "muscle": "Glutes",
    "equipment": "Resistance Band",
    "difficulty": "Beginner",
    "cues": "Lie on side with band above knees, open top knee without rolling pelvis back.",
    "custom": false
  },
  {
    "id": "standing-calf-raise",
    "name": "Standing Calf Raise",
    "muscle": "Calves",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Full stretch at bottom (pause 1-2s), drive all the way onto big toe ball.",
    "custom": false
  },
  {
    "id": "seated-calf-raise",
    "name": "Seated Calf Raise",
    "muscle": "Calves",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Bent-knee position specifically targets the soleus; pause at bottom and top.",
    "custom": false
  },
  {
    "id": "leg-press-calf-raise",
    "name": "Leg Press Calf Press",
    "muscle": "Calves",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Balls of feet on bottom edge of sled, keep knees slightly soft, press through toes.",
    "custom": false
  },
  {
    "id": "single-leg-dumbbell-calf-raise",
    "name": "Single-Leg Dumbbell Calf Raise",
    "muscle": "Calves",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Stand on step edge holding dumbbell, full stretch and peak squeeze.",
    "custom": false
  },
  {
    "id": "donkey-calf-raise",
    "name": "Donkey Calf Raise",
    "muscle": "Calves",
    "equipment": "Machine",
    "difficulty": "Intermediate",
    "cues": "Hinged hip position maximizes gastrocnemius stretch under load.",
    "custom": false
  },
  {
    "id": "tibialis-raise",
    "name": "Wall Tibialis Raise",
    "muscle": "Calves",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Lean back against wall, feet forward, pull toes up toward shins for ankle resilience.",
    "custom": false
  },
  {
    "id": "hanging-leg-raise",
    "name": "Hanging Leg Raise",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Curl pelvis upward toward ribs (not just swinging legs) to truly engage abs.",
    "custom": false
  },
  {
    "id": "hanging-knee-raise",
    "name": "Hanging Knee Raise",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Tuck knees up and curl lower spine at top, lower under control.",
    "custom": false
  },
  {
    "id": "cable-crunch",
    "name": "Kneeling Cable Crunch",
    "muscle": "Abs & Core",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Hold rope beside ears, flex spine downward bringing ribs toward pelvis.",
    "custom": false
  },
  {
    "id": "ab-wheel-rollout",
    "name": "Ab Wheel Rollout",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Advanced",
    "cues": "Tuck pelvis (hollow body), roll out as far as core stays braced, pull back.",
    "custom": false
  },
  {
    "id": "plank",
    "name": "Forearm Plank",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Straight line head-to-heels, squeeze glutes and brace abs hard.",
    "custom": false
  },
  {
    "id": "side-plank",
    "name": "Side Plank",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Stack feet or stagger, lift hips high to target obliques and QL.",
    "custom": false
  },
  {
    "id": "russian-twist",
    "name": "Weighted Russian Twist",
    "muscle": "Abs & Core",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Lean back slightly, rotate ribcage side-to-side under control.",
    "custom": false
  },
  {
    "id": "bicycle-crunches",
    "name": "Bicycle Crunches",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Slow controlled rotation bringing shoulder toward opposite knee.",
    "custom": false
  },
  {
    "id": "decline-sit-ups",
    "name": "Decline Bench Sit-Ups",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Anchor feet, control eccentric descent, flex abs cleanly upward.",
    "custom": false
  },
  {
    "id": "pallof-press",
    "name": "Cable Pallof Press (Anti-Rotation)",
    "muscle": "Abs & Core",
    "equipment": "Cable",
    "difficulty": "Beginner",
    "cues": "Stand perpendicular to cable, press handle straight out resisting rotational pull.",
    "custom": false
  },
  {
    "id": "woodchoppers-cable",
    "name": "Cable Woodchoppers",
    "muscle": "Abs & Core",
    "equipment": "Cable",
    "difficulty": "Intermediate",
    "cues": "Rotate through torso and hips diagonally across body with braced core.",
    "custom": false
  },
  {
    "id": "dead-bug",
    "name": "Dead Bug",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Press lower back firmly into floor while extending opposite arm and leg.",
    "custom": false
  },
  {
    "id": "dragon-flag",
    "name": "Dragon Flag",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Advanced",
    "cues": "Grip bench behind head, lower rigid body slowly from shoulders.",
    "custom": false
  },
  {
    "id": "v-ups",
    "name": "V-Ups",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Simultaneously raise straight legs and torso to touch toes at top.",
    "custom": false
  },
  {
    "id": "mountain-climbers",
    "name": "Mountain Climbers",
    "muscle": "Abs & Core",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "High plank position, drive knees briskly toward chest keeping hips level.",
    "custom": false
  },
  {
    "id": "power-clean",
    "name": "Barbell Power Clean",
    "muscle": "Full Body",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Explosive triple extension of hips/knees/ankles, catch bar smoothly in front rack.",
    "custom": false
  },
  {
    "id": "hang-clean",
    "name": "Barbell Hang Clean",
    "muscle": "Full Body",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Start above knees, snap hips explosively and whip elbows under bar.",
    "custom": false
  },
  {
    "id": "barbell-snatch",
    "name": "Barbell Snatch",
    "muscle": "Full Body",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Wide grip, explosive pull from floor into overhead squat catch.",
    "custom": false
  },
  {
    "id": "clean-and-jerk",
    "name": "Clean and Jerk",
    "muscle": "Full Body",
    "equipment": "Barbell",
    "difficulty": "Advanced",
    "cues": "Clean bar to shoulders, dip and split-jerk overhead to stable lockout.",
    "custom": false
  },
  {
    "id": "barbell-thruster",
    "name": "Barbell Thruster",
    "muscle": "Full Body",
    "equipment": "Barbell",
    "difficulty": "Intermediate",
    "cues": "Front squat directly into overhead press in one fluid explosive motion.",
    "custom": false
  },
  {
    "id": "dumbbell-thruster",
    "name": "Dumbbell Thruster",
    "muscle": "Full Body",
    "equipment": "Dumbbell",
    "difficulty": "Beginner",
    "cues": "Squat with dumbbells at shoulders and drive straight overhead.",
    "custom": false
  },
  {
    "id": "turkish-get-up",
    "name": "Kettlebell Turkish Get-Up",
    "muscle": "Full Body",
    "equipment": "Kettlebell",
    "difficulty": "Advanced",
    "cues": "Keep eyes locked on overhead bell as you transition from lying to standing.",
    "custom": false
  },
  {
    "id": "kettlebell-clean-and-press",
    "name": "Kettlebell Clean & Press",
    "muscle": "Full Body",
    "equipment": "Kettlebell",
    "difficulty": "Intermediate",
    "cues": "Clean bell softly to rack position, brace glutes, press vertically.",
    "custom": false
  },
  {
    "id": "burpees",
    "name": "Burpees",
    "muscle": "Full Body",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Drop to chest on floor, pop feet forward, jump vertically with hands overhead.",
    "custom": false
  },
  {
    "id": "sled-push",
    "name": "Weighted Sled Push / Prowler",
    "muscle": "Full Body",
    "equipment": "Machine",
    "difficulty": "Intermediate",
    "cues": "Forward lean, drive forcefully through balls of feet with steady strides.",
    "custom": false
  },
  {
    "id": "treadmill-running",
    "name": "Treadmill Running",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Maintain upright posture, midfoot strike, track duration/distance or incline.",
    "custom": false
  },
  {
    "id": "incline-treadmill-walk",
    "name": "Incline Treadmill Walk (12-3-30)",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Set 10-15% incline, steady brisk pace without holding handrails.",
    "custom": false
  },
  {
    "id": "rowing-machine",
    "name": "Concept2 Rowing Machine",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Drive sequence: Legs -> Hips -> Arms; recovery: Arms -> Hips -> Legs.",
    "custom": false
  },
  {
    "id": "assault-air-bike",
    "name": "Assault / Air Bike",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Synchronize arm push/pull with steady leg cadence for intervals or steady state.",
    "custom": false
  },
  {
    "id": "stationary-bike",
    "name": "Stationary / Spin Bike",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Set saddle height so knee has slight bend at bottom of pedal stroke.",
    "custom": false
  },
  {
    "id": "stairmaster",
    "name": "StairMaster / StepMill",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Full foot placement on steps, stand tall rather than leaning heavily on rails.",
    "custom": false
  },
  {
    "id": "elliptical-trainer",
    "name": "Elliptical Trainer",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Beginner",
    "cues": "Low-impact full-body conditioning; adjust resistance and incline.",
    "custom": false
  },
  {
    "id": "jump-rope",
    "name": "Jump Rope / Double-Unders",
    "muscle": "Cardio",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Small light hops on balls of feet, turn rope from wrists with elbows tucked.",
    "custom": false
  },
  {
    "id": "battle-ropes",
    "name": "Battle Ropes",
    "muscle": "Cardio",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Athletic quarter-squat stance, generate alternating or double waves from core.",
    "custom": false
  },
  {
    "id": "box-jumps",
    "name": "Plyometric Box Jumps",
    "muscle": "Cardio",
    "equipment": "Bodyweight",
    "difficulty": "Intermediate",
    "cues": "Swing arms, explode onto box, land softly with bent knees, step down safely.",
    "custom": false
  },
  {
    "id": "ski-erg",
    "name": "SkiErg Machine",
    "muscle": "Cardio",
    "equipment": "Machine",
    "difficulty": "Intermediate",
    "cues": "Hinge at hips and pull handles forcefully down past thighs.",
    "custom": false
  },
  {
    "id": "outdoor-running",
    "name": "Outdoor Running / Sprints",
    "muscle": "Cardio",
    "equipment": "Bodyweight",
    "difficulty": "Beginner",
    "cues": "Log distance, pace, or interval rounds in notes/reps.",
    "custom": false
  }
];

export const WORKOUT_TEMPLATES = [
  {
    id: "push",
    name: "Push Day (Chest / Shoulders / Triceps)",
    tag: "PPL",
    exercises: ["barbell-bench-press", "incline-dumbbell-press", "seated-dumbbell-shoulder-press", "dumbbell-lateral-raise", "cable-crossover", "cable-rope-pushdown"]
  },
  {
    id: "pull",
    name: "Pull Day (Back / Biceps / Rear Delts)",
    tag: "PPL",
    exercises: ["pull-ups", "barbell-bent-over-row", "lat-pulldown-wide", "seated-cable-row", "cable-face-pull", "ez-bar-curl", "hammer-curl"]
  },
  {
    id: "legs",
    name: "Leg Day (Quads / Hamstrings / Glutes / Calves)",
    tag: "PPL",
    exercises: ["barbell-back-squat", "romanian-deadlift-barbell", "leg-press-45", "seated-leg-curl", "leg-extension-machine", "standing-calf-raise"]
  },
  {
    id: "upper",
    name: "Upper Body Strength",
    tag: "Upper/Lower",
    exercises: ["barbell-bench-press", "barbell-bent-over-row", "overhead-barbell-press", "lat-pulldown-wide", "dumbbell-bicep-curl", "cable-tricep-pushdown"]
  },
  {
    id: "lower",
    name: "Lower Body Power",
    tag: "Upper/Lower",
    exercises: ["barbell-back-squat", "conventional-deadlift", "bulgarian-split-squat", "lying-leg-curl", "barbell-hip-thrust", "seated-calf-raise"]
  },
  {
    id: "fullbody",
    name: "Full Body Foundation",
    tag: "Full Body",
    exercises: ["barbell-back-squat", "barbell-bench-press", "single-arm-dumbbell-row", "overhead-barbell-press", "romanian-deadlift-barbell", "hanging-leg-raise"]
  }
];
