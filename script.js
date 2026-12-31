/* ==========================================================================
   Where is AdamBot?  ·  CSC4702  ·  shared script
   Classic script (no ES modules) so it works from file://. No network calls.
   Everything is wrapped in one IIFE: no globals leak.

   Sections
     1. Utilities
     2. STRINGS (English / Bahasa Melayu): edit text here
     3. Language toggle (i18n)
     4. Header: mobile menu
     5. Scroll-in fade
    5b. Video pages: title reveal
     6. Video players (missing-file fallback)
     7. Gallery video slider
     8. Video 3: fusion example figure
    8b. Home: scroll-driven level slideshow
     9. Lab: tabs, canvas helpers, Junior / High school / Undergraduate labs + Kalman
    10. Quiz
    11. Ask AdamBot chat
   ========================================================================== */
(function () {
  'use strict';

  /* 1. Utilities ---------------------------------------------------------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  /* Round half away from zero with a tiny epsilon so 346.45 -> "346.5" */
  function fmt(x, dp) {
    var p = Math.pow(10, dp);
    var r = Math.round(x * p + (x >= 0 ? 1e-7 : -1e-7)) / p;
    return r.toFixed(dp);
  }
  function gauss(x, mu, s) { var z = (x - mu) / s; return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI)); }
  function fuse(m1, s1, m2, s2) {
    var v1 = s1 * s1, v2 = s2 * s2;
    return { mu: (m1 * v2 + m2 * v1) / (v1 + v2), sigma: Math.sqrt((v1 * v2) / (v1 + v2)) };
  }
  function echoDelayMs(cm) { return (cm / 100 * 2) / 343 * 1000; }
  function randn() { var u = 0, v = 0; while (u === 0) u = Math.random(); while (v === 0) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(reduceMQ && reduceMQ.matches); }
  function onReducedChange(fn) {
    if (!reduceMQ) return;
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', fn); else if (reduceMQ.addListener) reduceMQ.addListener(fn);
  }
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  var C = {
    page: cssVar('--page') || '#F2EEE3', sage: cssVar('--sage') || '#E2E5D4', green: cssVar('--green') || '#1F3A2E',
    ink: cssVar('--ink') || '#111111', muted: cssVar('--muted') || '#555A4E', rule: cssVar('--rule') || '#D6D1BF',
    panel: cssVar('--panel') || '#F8F5EB', sand: cssVar('--sand') || '#E7E3D2', accent: cssVar('--accent') || '#B5532F'
  };
  function alpha(hex, a) {   /* '#RRGGBB' + alpha -> rgba(), so tints follow the CSS variables */
    var h = hex.replace('#', '');
    return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')';
  }

  /* 2. STRINGS -------------------------------------------------------------
     Every visible string has a key here. HTML elements use
       data-i18n="key"        -> textContent
       data-i18n-html="key"   -> innerHTML (trusted strings below only)
       data-i18n-attr="aria-label:key;title:key2"
     Math symbols and numbers are kept identical in both languages.        */
  var STRINGS = {
    en: {
      'skip': 'Skip to content',
      'noscript': 'This site needs JavaScript for the language toggle, videos and simulations.',
      'nav.label': 'Main', 'nav.menu': 'Menu', 'nav.menuLabel': 'Open or close the menu',
      'nav.overview': 'Home', 'nav.videos': 'Watch', 'nav.lab': 'Labs', 'nav.challenges': 'Quiz', 'nav.robot': 'Ask AdamBot', 'nav.reflection': 'Reflection',
      'lang.label': 'Language', 'lang.en': 'English', 'lang.bm': 'Bahasa Melayu',
      'footer.left': 'Where is AdamBot? · CSC4702 Robotic System Development · Sem 1 2026/2027',
      'footer.tag': 'Sensors, sensor fusion and localization, told three ways.',
      'footer.nav': 'Footer',
      'footer.top': 'Back to top ↑',
      'title.index': 'Home · Where is AdamBot?', 'title.gallery': 'Watch · Where is AdamBot?', 'title.v1': 'Video 1: Meet AdamBot · Where is AdamBot?',
      'title.v2': 'Video 2: How does AdamBot measure distance? · Where is AdamBot?', 'title.v3': 'Video 3: How does AdamBot know where it is? · Where is AdamBot?',
      'title.lab': 'Labs · Where is AdamBot?', 'title.challenges': 'Quiz · Where is AdamBot?', 'title.robot': 'Ask AdamBot · Where is AdamBot?', 'title.reflection': 'Reflection · Where is AdamBot?',

      /* Home */
      'hero.eyebrow': 'Sensors, sensor fusion and localization · CSC4702',
      'hero.h1a': 'How robots', 'hero.h1b': 'perceive', 'hero.h1c': 'the world.',
      'hero.intro': 'An online exhibit on sensors, sensor fusion and localization. One robot, one question, told three ways: from everyday intuition to applied physics to probabilistic estimation.',
      'hero.ctaLab': 'Open the labs →', 'hero.ctaVideos': 'Watch the three videos →',
      'radar.alt': 'Animated radar: an ultrasonic beam sweeps 360 degrees every 6 seconds and four targets flash as the beam passes them.',
      'radar.caption': 'Fig. 1 — Ultrasonic sweep, 360° every 6 s', 'radar.targets': '4 targets',
      'facts.format': 'Format', 'facts.formatV': '3 videos, 3–5 min each', 'facts.aud': 'Audiences', 'facts.audV': 'Junior · Pre-U · Undergraduate',
      'facts.hands': 'Hands-on', 'facts.handsV': '3 live demos · 5-question quiz · Ask AdamBot',
      'depths.title': 'Same robot, three depths', 'depths.desc': 'One story in three chapters. AdamBot learns to sense with echoes, then measures exact distances, then his friend Rover 67 works out where it is. The maths deepens with each audience.',
      'd1.kicker': 'Video 1 · Junior school (13–15)', 'd1.title': 'How can a robot see with sound?',
      'd1.text': 'Meet AdamBot, a little robot who uses echoes to find things before he crashes into them. No formulas, only near, far, go, slow and stop.',
      'd1.anim': 'Animation: a robot sends a sound pulse towards a wall and the echo returns.',
      'd2.kicker': 'Video 2 · High school / Pre-U', 'd2.title': 'How does AdamBot measure distance?',
      'd2.text': 'An ultrasonic echo and time-of-flight lead to d = (v × t) / 2, then to obstacle avoidance, sensor fusion and localization.',
      'd2.anim': 'Animation: a timeline bar fills with the outgoing pulse, then the echo.',
      'd3.kicker': 'Video 3 · Undergraduate & pro', 'd3.title': 'How does AdamBot know where it is?',
      'd3.text': 'Rover 67 delivers a parcel across campus. Noisy GPS, slipping wheels, Bayes’ rule and a Kalman filter turn doubt into a confident pose.',
      'd3.anim': 'Animation: two bell curves drift together and a narrower fused curve grows between them.',
      'd1.near': 'Quick echo → near',
      'd1.far': 'Slow echo → far',
      'ds.odo': 'odometry · σ² 8',
      'ds.lidar': 'LiDAR · σ² 2',
      'd1.try': 'Open the Junior lab →', 'd2.try': 'Open the High school lab →', 'd3.try': 'Open the Undergraduate lab →',
      'dp.nav': 'Choose a level', 'dp.seg1': '01 · Junior school', 'dp.seg2': '02 · High school', 'dp.seg3': '03 · Undergraduate', 'dp.hint': 'Scroll to continue ↓',
      'v3.fusionLead': 'The worked example from the video',
      'fusion.kicker': 'Rover on the covered walkway',
      'fusion.h2': 'Two uncertain estimates make one <em>confident</em> one.',
      'fusion.text': 'After slipping on gravel, Rover’s movement prediction says 10 m (σ² = 8 m²). Matching LiDAR against the map says 13 m (σ² = 2 m²). The Kalman gain is K = 8 / (8 + 2) = 0.8, so the estimate moves 80% of the way to <strong>12.4 m</strong> and the variance drops to 1.6 m². Rover has not moved a centimetre. Only its estimate has changed.',
      'fusion.legA': 'Prediction, odometry (10 m)', 'fusion.legB': 'Measurement, LiDAR (13 m)', 'fusion.legF': 'Fused (12.4 m)',
      'fusion.result': 'Fused result', 'fusion.alt': 'Two bell curves: the odometry prediction at 10 metres with variance 8 square metres, and the LiDAR measurement at 13 metres with variance 2 square metres. The fused curve peaks at 12.4 metres and is the narrowest, with variance 1.6 square metres.',
      'obj.label': 'Objectives',
      'obj.1': 'Show mastery of sensing, time-of-flight physics, noise models and sensor fusion.',
      'obj.2': 'Turn engineering ideas into clear explanations for non-specialists.',
      'obj.3': 'Deliver a self-contained offline hub with videos and hands-on simulations.',
      'team.label': 'Team',

      /* Gallery */
      'gal.title': 'Watch it at your level',
      'gal.desc': 'Choose your level below. Each video opens its own page with the full story.', 'gal.min': 'min', 'gal.watch': 'Watch video →',
      'gal.tag1': 'Ages 13–15 · Junior school', 'gal.tag2': 'Ages 15–18 · High school', 'gal.tag3': 'Ages 18+ · Undergraduate',
      'gal.lab1': 'Junior school · intuition first', 'gal.lab2': 'High school · applied physics', 'gal.lab3': 'Undergraduate · formal theory',
      'gal.vid1': 'Video 01', 'gal.vid2': 'Video 02', 'gal.vid3': 'Video 03',
      'v1.poster': 'Video 01 · Junior school', 'v2.poster': 'Video 02 · High school', 'v3.poster': 'Video 03 · Undergraduate',
      'v1.add': 'Add assets/video1.mp4 to play', 'v2.add': 'Add assets/video2.mp4 to play', 'v3.add': 'Add assets/video3.mp4 to play',
      'v1.posterAlt': 'Video 1 poster. The video file has not been added yet.', 'v2.posterAlt': 'Video 2 poster. The video file has not been added yet.', 'v3.posterAlt': 'Video 3 poster. The video file has not been added yet.',
      'v1.videoLabel': 'Video 1: Meet AdamBot. How can a robot see with sound?', 'v2.videoLabel': 'Video 2: How does AdamBot measure distance?', 'v3.videoLabel': 'Video 3: How does AdamBot know where it is?',
      'v1.kicker': 'Ages 13–15 · intuition first', 'v1.title': 'Meet AdamBot: How can a robot see with sound?',
      'v1.desc': 'Close your eyes and try walking across your classroom. Bonk! Robots face the same problem. Meet AdamBot, a little robot who uses echoes to find things before he crashes into them.',
      'v1.metaphor': 'Shout “Hello!” in an empty hall → hear it come back.',
      'v2.kicker': 'High school / Pre-U · applied physics', 'v2.title': 'How does AdamBot measure distance?',
      'v2.desc': 'Ultrasonic sensors and time-of-flight, the distance formula with a worked example, obstacle avoidance, and a first look at sensor fusion and localization.',
      'v3.kicker': 'Undergraduate & pro · formal theory', 'v3.title': 'How does AdamBot know where it is?',
      'v3.desc': 'Follow Rover 67 on a parcel delivery: GPS noise and bias, wheel slip, Bayes’ rule, Gaussians and a Kalman filter that fuses odometry with LiDAR.',
      'g.sensor.t': 'Sensor', 'g.sensor.d': 'a device that turns light, sound or distance into an electrical signal.',
      'g.ultra.t': 'Ultrasonic', 'g.ultra.d': 'sound above human hearing, used by bats and small robots to find walls.',
      'g.echo.t': 'Echo', 'g.echo.d': 'a sound that bounces off a surface and comes back to you.',
      'g.tof.t': 'Time-of-flight', 'g.tof.d': 'round-trip time of a pulse. Halve it for one-way distance.',
      'g.sos.t': 'Speed of sound', 'g.sos.d': 'about 343 m/s in air at room temperature.',
      'g.usens.t': 'Ultrasonic sensor', 'g.usens.d': 'a distance sensor with a transmitter and a receiver. It sends sound too high for humans to hear and listens for the echo.',
      'g.avoid.t': 'Obstacle avoidance', 'g.avoid.d': 'detect, measure, react: if an obstacle is too close, the robot stops and changes direction.',
      'g.var.t': 'Variance (σ²)', 'g.var.d': 'the standard deviation squared. A smaller variance means a more precise estimate, so it decides how much each estimate is trusted.',
      'g.kal.t': 'Kalman gain (K)', 'g.kal.d': 'how far to move from the prediction towards the measurement: K = σ²ₚ / (σ²ₚ + σ²ₘ). In the video, K = 0.8.',
      'g.loc.t': 'Localization and pose', 'g.loc.d': 'estimating the robot’s pose on a map: its position x, y and its heading θ.',

      /* Video pages */
      'vp.learn': 'What you will learn', 'vp.key': 'Key idea',
      'vp.try': 'Try it in the lab →', 'vp.prev': '← Previous video', 'vp.next': 'Next video →', 'vp.nav': 'Video pages',
      'vp.back': '← All videos', 'vp.words': 'Words to know', 'vp.formulas': 'The formulas', 'vp.picture': 'The everyday picture', 'vp.tryTitle': 'Now try it yourself.',
      'vp.meta1': 'Video 01 · Junior school (13–15)', 'vp.meta2': 'Video 02 · High school / Pre-U', 'vp.meta3': 'Video 03 · Undergraduate & pro',
      'v1.unitNote': 'Sound is very fast, about 1 km in 3 seconds, so a box 180 cm away echoes back in about 10 ms. AdamBot’s rules: 155 cm or more, full speed ahead. 85 to 154 cm, slow down. Under 85 cm, stop.',
      'v2.unitNote': 'd is the distance in metres, v is the speed of sound (about 343 m/s at room temperature) and t is the round-trip echo time in seconds. In the video, t = 1.75 ms = 0.00175 s.',
      'v3.unitNote': 'μ and z are positions in metres, so the variances σ² are in square metres. Subscript p is the movement prediction and m is the measurement (LiDAR); z is the measured value. In the video: 10 + 0.8 × (13 − 10) = 12.4 m and (1 − 0.8) × 8 = 1.6 m².',
      'v1.tryText': 'Drag the obstacle in the Junior lab and watch AdamBot’s reading change. Can you find where he changes from going to slowing down, and from slowing down to stopping?',
      'v2.tryText': 'Try both ideas from the video: work out the 1.75 ms example in the High school lab, then move the obstacle in the Junior lab and watch the robot detect, measure and react.',
      'v2.try1': 'Try the 1.75 ms example →', 'v2.try2': 'Try obstacle avoidance: detect, measure, react →',
      'v3.tryText': 'Set the odometry and LiDAR noise in the fusion demo, or switch to 1-D Kalman mode to watch predict, measure, correct repeat.',
     
      'v1.summary': 'Close your eyes and try walking across your classroom. Bonk! Robots face the same problem. Meet AdamBot, a little robot who uses echoes to find things before he crashes into them. Find out how an ultrasonic sensor works, take the quick challenge, then try it yourself in the Junior lab.',
      'v1.l1': 'Sensors are a robot’s senses: a camera for eyes, a microphone for ears, a bump switch for touch.',
      'v1.l2': 'What an ultrasonic echo is, and how its waiting time tells AdamBot if something is near or far.',
      'v1.l3': 'How AdamBot decides to go, slow down or stop.',
      'vp.storyL': 'AdamBot’s story', 'vp.story1': 'Chapter 1 of 3',
      'vp.story2': 'Chapter 2 of 3',
      'vp.story3': 'Chapter 3 of 3',
      'vp.chN1': 'Chapter 1', 'vp.chN2': 'Chapter 2', 'vp.chN3': 'Chapter 3', 'vp.ch1': 'Seeing with sound', 'vp.ch2': 'Measuring distance', 'vp.ch3': 'Finding the way',
      'v1.story': 'AdamBot learns his first trick: send a sound, count the wait, and a short wait means something is close. Next, in Chapter 2, he finds out how to turn that tiny wait into an exact distance.',
      'v2.story': 'In Chapter 1, AdamBot learned that a short wait means close. Now he wants to know exactly how close. This chapter looks inside the trick he uses: the maths that turns a 1.75 ms echo into 30 cm, how he uses it to avoid obstacles, and how one sensor is not enough to know where he is.',
      'v3.story': 'AdamBot can now measure exact distances. But crossing a whole campus takes more than one sensor. Meet AdamBot’s friend Rover 67, a delivery robot that has to work out where it is when GPS bounces and its wheels slip.',
      'v1.keyText': 'AdamBot sends a quick sound pulse and counts until the echo comes back. A short wait means close. A long wait means far.',
     
      'v2.summary': 'This video explains how robots measure distance and understand their surroundings using sensors. It focuses on ultrasonic sensors, which use high-frequency sound waves to detect nearby objects and calculate distance through the time-of-flight principle. We work through the distance formula with an example, see how robots use distance for obstacle avoidance in delivery robots and smart parking systems, and meet sensor fusion and localization with ultrasonic sensors, cameras and wheel encoders.',
      'v2.l1': 'Explain how an ultrasonic sensor detects objects using sound waves.',
      'v2.l2': 'Describe the time-of-flight principle.',
      'v2.l3': 'Apply the ultrasonic distance formula to calculate distance.',
      'v2.l4': 'Explain how robots use distance measurements for obstacle avoidance.',
      'v2.l5': 'Describe the roles of ultrasonic sensors, cameras and wheel encoders.',
      'v2.l6': 'Explain the basic concepts of sensor fusion and localization.',
      'v2.keyText': 'Multiply the speed of sound by the echo time, then divide by two, because the sound travels to the object and back.',
     
      'v3.summary': 'Rover 67, a campus delivery robot, has to carry a parcel from the main hall to the library. It has a map, but GPS bounces off buildings and its wheels slip on gravel, so it never knows exactly where it is. We follow Rover as it estimates its pose (x, y, θ), uses Bayes’ rule to work out which red door it is next to, describes its uncertainty with a Gaussian, and fuses odometry with LiDAR in a one-dimensional Kalman filter.',
      'v3.l1': 'Why GPS noise and bias, and wheel slip in odometry, mean no single sensor can be trusted on its own.',
      'v3.l2': 'How Markov localization updates a belief with Bayes’ rule, and how a Gaussian (μ, σ²) describes uncertainty.',
      'v3.l3': 'How the Kalman gain weights prediction against measurement, and why predict, measure, correct shrinks the variance.',
      'v3.keyText': 'Trust each estimate according to its variance. The Kalman gain moves the prediction towards the measurement, and the new variance is smaller than either input.',
      'v3.intlTitle': 'A note for international viewers',
      'v3.intl': 'This video uses clear English, short sentences and standard notation (x, y, θ, μ, σ², K). A few light jokes and everyday phrases, such as “tricks up its sleeve”, are not needed to follow the maths. We recommend turning on subtitles. Every number on screen matches the worked example on this page.',
      'v3.scenes': 'Inside the video',
      'v3.scenesLead': 'Ten short scenes follow one delivery. Every idea is introduced when Rover needs it.',
      'v3.s1t': 'The big question',
      'v3.s1d': 'How does a robot know where it is, when no one tells it where to turn or stop?',
      'v3.s2t': 'Meet Rover 67',
      'v3.s2d': 'A campus delivery robot takes a parcel from the main hall to the library. It has a map, but where is it on that map?',
      'v3.s3t': 'Why not just use GPS?',
      'v3.s3d': 'Signals bounce off buildings. Readings jump around (noise) and shift one way (bias), until GPS puts Rover inside a building.',
      'v3.s4t': 'What else can Rover use?',
      'v3.s4d': 'Wheel encoders and an IMU sense Rover’s own motion (proprioceptive). LiDAR, the camera and GPS sense the world (exteroceptive).',
      'v3.s5t': 'When sensors get it wrong',
      'v3.s5d': 'On gravel the wheels slip. The encoders keep counting, so wheel odometry overestimates the distance, and errors build up.',
      'v3.s6t': 'Understanding localization',
      'v3.s6d': 'Position x, y and heading θ together form the pose. Localization estimates the pose.',
      'v3.s7t': 'Where could Rover be?',
      'v3.s7d': 'Five doors, 20% each. The camera sees red, three times as likely at a red door, so Bayes’ rule gives each red door about 33%. This is Markov localization.',
      'v3.s8t': 'How certain is Rover?',
      'v3.s8d': 'LiDAR matches a unique corner to the map. The remaining doubt is a Gaussian: mean, standard deviation and variance.',
      'v3.s9t': 'Sensor fusion and the Kalman filter',
      'v3.s9d': 'Prediction 10 m (σ² 8), LiDAR 13 m (σ² 2). K = 0.8 gives 12.4 m with σ² 1.6 m².',
      'v3.s10t': 'Mission accomplished',
      'v3.s10d': 'Predict, measure, correct, again and again, until the parcel reaches the library.',
      'g.noise.t': 'Noise and bias',
      'g.noise.d': 'noise makes readings jump around at random; bias shifts them consistently in one direction, like GPS reflecting off walls.',
      'g.prop.t': 'Proprioceptive / exteroceptive',
      'g.prop.d': 'sensors that measure the robot’s own motion (encoders, IMU) versus sensors that observe the world (GPS, LiDAR, camera).',
      'g.odo.t': 'Wheel odometry',
      'g.odo.d': 'estimating distance from wheel rotations and wheel size. Wheel slip makes it overestimate, and the errors build up over time.',
      'g.markov.t': 'Markov localization',
      'g.markov.d': 'keeping a probability for every possible location: each move spreads it out, and each observation sharpens it with Bayes’ rule.',
      'g.gauss.t': 'Gaussian distribution',
      'g.gauss.d': 'a bell-shaped belief. The mean μ is the best estimate and the standard deviation σ is the spread.',
      'g.fusion.t': 'Sensor fusion',
      'g.fusion.d': 'combining information from different sources into one better estimate.',
      'v3.bayesNote': 'Bayes’ rule in the video: red-door prior 0.2, likelihood 3 vs 1, so P = (3 × 0.2) / (2 × 3 × 0.2 + 3 × 1 × 0.2) ≈ 0.33 for each red door.',
      'v3.jLabel': 'Rover’s route, scene by scene',
      'v3.jAlt': 'Animated map: Rover 67 drives from the main hall to the library. GPS readings scatter between buildings, its wheels slip on gravel, it checks two red doors under a covered walkway, and its uncertainty shrinks before it reaches the library.',
      'v3.jHall': 'Main hall',
      'v3.jLib': 'Library',
      'v3.jGhost': 'odometry thinks',
      'v3.jGps': 'GPS: inside?',
      'v3.jGravel': 'gravel',
      'v3.jc0': 'Rover 67 leaves the main hall with a parcel.',
      'v3.jc1': 'Between buildings, GPS readings jump around (noise) and drift one way (bias).',
      'v3.jc2': 'On gravel the wheels slip, so odometry thinks Rover has gone farther than it has.',
      'v3.jc3': 'At the junction, position is not enough: Rover also needs its heading θ.',
      'v3.jc4': 'Two red doors: Bayes’ rule keeps both possibilities until LiDAR spots the unique corner.',
      'v3.jc5': 'Kalman update: the estimate moves to where the evidence points, and the uncertainty shrinks.',
      'v3.jc6': 'Predict, measure, correct. Parcel delivered to the library.',
      'v3.jPause': 'Pause',
      'v3.jPlay': 'Play',
      'v3.jStep': 'Go to step {n}',
      'v3.jSteps': 'Steps',
      'v3.bKicker': 'Scene 7 · Markov localization',
      'v3.bH2': 'Which <em>red</em> door?',
      'v3.bText': 'Five doors, all equally likely. The camera sees red, and it is three times as likely to report red at a red door. Bayes’ rule multiplies each door’s prior by that likelihood, then rescales so the total is 100%.',
      'v3.bBtn': 'Replay: camera sees red',
      'v3.bAlt': 'Five doors with probability bars, in the order green, red, green, red, green.',
      'v3.bPrior': 'Before the camera: 20% at every door.',
      'v3.bPost': 'After seeing red: about 33% at each red door and 11% at each green door. Still two strong possibilities.',
      'v3.fReplay': 'Replay',
      'v3.fMove': 'K = 0.8 · 80% of the way',

      /* Lab */
      'lab.title': 'Pick your lab',
      'lab.tabs': 'Simulations', 'tier1': 'Ages 13–15', 'tier2': 'Pre-U', 'tier3': 'Year 3+',
      't1.name': 'Junior lab', 't2.name': 'High school lab', 't3.name': 'Undergraduate lab',
      't1.head': 'Junior lab · drag the obstacle', 't1.safe': 'Safe distance', 't1.caution': 'Caution', 't1.stop': 'Stop',
      't1.clear': 'Clear path', 't1.slow': 'Slow down', 't1.ahead': 'Obstacle ahead!',
      't1.dist': 'Obstacle distance', 't1.reading': 'Reading', 't1.delay': 'Echo delay', 't1.pulse': 'Send sound pulse', 't1.robot': 'ADAMBOT', 't1.obstacle': 'OBSTACLE',
      't1.cv': 'Junior lab. AdamBot, on the left, sends a sound pulse to an obstacle {d} cm away. Reading: {s}. Echo delay {ms} ms. Drag the obstacle or use the slider below.',
      't1.h': 'What is happening?',
      't1.p1': 'AdamBot sends a short burst of ultrasonic sound. It hits the obstacle, bounces back, and AdamBot measures how long the trip took. Sound in air travels at about 343 m/s, so the delay is tiny: at 180 cm it is only 10.5 milliseconds.',
      't1.p2': 'AdamBot uses the delay to decide what to do. Under 85 cm it stops (“Obstacle ahead!”), from 85 to 154 cm it slows down, and from 155 cm it has a clear path. Drag the obstacle and watch the reading change.',
      't2.head': 'High school lab · time-of-flight', 't2.time': 'Round-trip time', 't2.speed': 'Speed of sound', 't2.distance': 'Distance',
      't2.out': 'OUT', 't2.echo': 'ECHO', 't2.wall': 'wall',
      't2.cv': 'Echo timeline. The outgoing pulse takes {h} ms to reach the wall and the echo takes {h} ms to return, {t} ms in total.',
      't2.h': 'How the calculator works',
      't2.p1': 'The sensor measures the round-trip time t: out to the wall and back. The sound travels the distance twice, so we halve it: d = (v × t) / 2.',
      't2.p2': 'Example from Video 2: the echo comes back after 1.75 ms, which is 0.00175 s. Multiply 343 by 0.00175, then divide by two: d ≈ 0.30 m, about 30 centimetres.',
      't3.head': 'Undergraduate lab · sensor fusion', 't3.legA': 'A odometry', 't3.legB': 'B LiDAR', 't3.legF': 'fused',
      't3.m1': 'Odometry prediction (μ₁)', 't3.s1': 'Odometry variance (σ₁²)', 't3.m2': 'LiDAR measurement (μ₂)', 't3.s2': 'LiDAR variance (σ₂²)',
      't3.fm': 'Fused mean', 't3.fs': 'Fused variance <span class="nc">σ²</span>',
      't3.smaller': 'The fused variance is <strong>{n}% smaller</strong> than the better sensor ({a} m² → {b} m²).',
      't3.cv': 'Gaussian fusion chart from 0 to 20 metres. Odometry at {m1} m, LiDAR at {m2} m. The fused belief peaks at {mu} m with sigma {s} m.',
      't3.howH': 'How it works', 't3.howP': 'Multiplying two Gaussians gives the fused curve. It sits closer to whichever sensor has the smaller variance, and its peak is taller and narrower.',
      't3.eqs': 'Fusion equations', 't3.eq1': 'Fused mean (weighted average)', 't3.eq2': 'Fused variance (always smaller than either input)', 't3.eq3': 'Uncertainty reduction percentage',
      'lab.eqDist': 'Distance formula', 'lab.eqRules': 'Calculation rules',
      't3.modeLabel': 'Simulation mode', 't3.modeFusion': 'Two-sensor fusion', 't3.modeKalman': '1-D Kalman filter',
      'k.intro': 'Set where AdamBot thinks he is, how far he drives and what his sensor reads. The chart shows one full cycle: predict, then update.',
      'k.mu0': 'Start estimate (μ₀)', 'k.u': 'Distance driven (u)', 'k.q': 'Motion noise (q)', 'k.zIn': 'Sensor reading (z)', 'k.r': 'Sensor noise (r)',
      'k.pm': 'Predicted <span class="nc">μp</span>', 'k.ps': 'Predicted <span class="nc">σp</span>', 'k.legStart': 'start', 'k.sub': 'Start uncertainty σ₀ = 0.5 m',
      'k.h': 'How the Kalman filter works', 'k.p1': 'Predict: AdamBot drives u metres, so his best guess moves to μp = μ₀ + u. Wheels slip, so the spread grows by the motion noise q.', 'k.p2': 'Update: the sensor reads z with noise r. The Kalman gain K decides how far to move towards z. A precise sensor (small r) pulls the estimate hard; a noisy one barely moves it. Try making r bigger than σp and watch K drop below 0.5.',
      'k.note': 'K = {k}, so the estimate moves <strong>{p}% of the way</strong> from the prediction to the sensor reading.',
      'k.step': 'Predict + update', 'k.reset': 'Reset', 'k.stepN': 'Step', 'k.gain': 'Kalman gain <span class="nc">K</span>', 'k.est': 'Estimate <span class="nc">μ</span>', 'k.sigma': 'Uncertainty <span class="nc">σ</span>', 'k.z': 'Measurement <span class="nc">z</span>',
      'k.eqs': 'Kalman equations', 'k.legPrior': 'predicted', 'k.legMeas': 'measurement z', 'k.legPost': 'updated', 'k.truth': 'true',
      'k.cv': 'Kalman filter chart. Predicted {pm} m, sensor reading {z} m, updated estimate {mu} m with sigma {s} m.',
      't3.h': 'Why fusion works',
      't3.p1': 'Each sensor gives a belief: a best guess μ and a spread σ. The fused mean is a weighted average, and the weights are the inverse variances, so the more precise sensor counts more.',
      't3.p2': 'The fused variance is always smaller than either input. In Kalman mode the same idea repeats over time: predict (uncertainty grows), measure, update (uncertainty shrinks).',

      /* Quiz */
      'ch.title': 'Can you predict it?',
      'ch.help': 'Need a hint? Open the labs →', 'ch.back': '← Back', 'ch.next': 'Next →', 'ch.check': 'Check my answers',
      'ch.qof': 'Question {n} of {t}', 'ch.answered': '{a} answered', 'ch.pick': 'Pick an answer first.',
      'ch.missing': 'Answer every question before you check. Still open: questions {list}.',
      'ch.panel': 'Your answers', 'ch.note': 'You can change any answer before you check. Nothing is marked until the end.',
      'ch.fAhead': 'OBSTACLE AHEAD!', 'ch.fWall': 'WALL', 'ch.fFused': 'fused σ = ?', 'ch.fSensor': 'Sensor', 'ch.fOdo': 'Odometry', 'ch.fLidar': 'LiDAR', 'ch.fSees': 'camera: red', 'ch.fDoor': '20% each',
      'ch.f1': 'A robot sends sound waves towards a box on a ruler from 0 to 250 cm and says Obstacle ahead!',
      'ch.f2': 'A robot sends a sound wave to an object and hears the echo 1.75 ms later. Sound travels at 343 m/s. The distance d is unknown.',
      'ch.f3': 'Two bell curves: Rover’s odometry prediction at 10 m is wide (variance 8 m²); the LiDAR measurement at 13 m is narrower and taller (variance 2 m²).',
      'ch.f4': 'A robot sends a sound wave to a wall. One arrow goes out to the wall and one comes back.',
      'ch.f5': 'Rover faces a row of five doors: green, red, green, red, green. Each door starts at 20%. Rover’s camera reports red.',
      'ch.n1': 'Junior lab', 'ch.n2': 'High school lab', 'ch.n3': 'Slipping wheels', 'ch.n4': 'Divide by two', 'ch.n5': 'Red doors',
      'ch.stDone': 'answered', 'ch.stCur': 'current question', 'ch.stTodo': 'not answered yet',
      'ch.complete': 'Challenge complete', 'ch.scoreText': 'Score: {s} out of {n}', 'ch.done': 'All done! You scored {s} out of {n}.',
      'ch.h5': 'Perfect. You think like a sensor.', 'ch.h34': 'You think like a sensor.', 'ch.h02': 'Good start. Let’s look again.',
      'ch.s5': 'Every answer was right, from the first echo to the fused estimate.',
      'ch.s34': 'Nearly there: read the short notes below for the ones that slipped.',
      'ch.s02': 'Each answer below has a short explanation, and the lab lets you try every idea.',
      'ch.your': 'Your answer: {a}', 'ch.right': 'Correct answer: {a}', 'ch.ok': 'Correct', 'ch.no': 'Wrong',
      'ch.retry': 'Try again', 'ch.lab': 'Open the labs →', 'ch.robi': 'Ask AdamBot →',
      'ch.k1': 'Junior lab', 'ch.k2': 'High school lab', 'ch.k3': 'Undergraduate lab', 'ch.k4': 'High school lab', 'ch.k5': 'Undergraduate lab',
      'ch.q1': 'Drag the obstacle until the robot says <strong>Obstacle ahead!</strong> About how close is it?',
      'ch.q1a': 'Under 85 cm', 'ch.q1b': 'About 150 cm', 'ch.q1c': 'Over 250 cm',
      'ch.e1': 'The robot stops when the obstacle is closer than 85 cm.',
      'ch.q2': 'An echo returns after <strong>1.75 ms</strong>. Sound travels at 343 m/s. How far away is the object?',
      'ch.e2': 'd = (343 × 0.00175) / 2 ≈ 0.30 m, about 30 cm.',
      'ch.q3': 'After slipping on gravel, Rover’s odometry predicts <strong>10 m</strong> (σ² = 8 m²). LiDAR matched to the map says <strong>13 m</strong> (σ² = 2 m²). The fused estimate lands…',
      'ch.q3a': 'Closer to the odometry (10 m)', 'ch.q3b': 'Closer to the LiDAR (13 m)', 'ch.q3c': 'Exactly in the middle (11.5 m)',
      'ch.e3': 'LiDAR has the smaller variance, so it gets more weight. K = 8 / (8 + 2) = 0.8, and 10 + 0.8 × 3 = 12.4 m.',
      'ch.q4': 'In d = (v × t) / 2, why do we divide by two?',
      'ch.q4a': 'The sound travels to the object and back', 'ch.q4b': 'Sound slows down to half speed in air', 'ch.q4c': 'The sensor has two parts',
      'ch.e4': 'The sound wave travels twice the actual distance: once towards the object and once back to the sensor.',
      'ch.q5': 'Rover is next to one of five doors, each equally likely. Two are red. The camera sees red, and it is three times as likely to report red at a red door. What is the chance Rover is at a particular red door?',
      'ch.e5': 'Bayes’ rule: (3 × 0.2) / (2 × 3 × 0.2 + 3 × 1 × 0.2) = 0.6 / 1.8 ≈ 33%. That is Markov localization in one step.',

      /* Ask AdamBot */
      'rb.title': 'Ask AdamBot',
      'rb.hi': 'Hi, I’m AdamBot.', 'rb.sub': 'Ask me how I sense the world',
      'rb.svg': 'AdamBot: a rounded square head with two orange eyes and an antenna.',
      'rb.log': 'Chat with AdamBot', 'rb.chips': 'Suggested questions', 'rb.reset': 'Reset chat', 'rb.typing': 'AdamBot is typing…', 'rb.you': 'You', 'rb.robi': 'AdamBot',
      'rb.greet': 'Hi! I am AdamBot, a small robot with an ultrasonic sensor and wheel encoders. My friend Rover 67 stars in Video 3. Tap a question below.',
      'rb.ready': 'Ready to help', 'rb.inputLabel': 'Type your own question', 'rb.placeholder': 'Or type your own question…', 'rb.send': 'Send',
      'rb.a.unknown': 'I only know a few topics so far. Try one of the suggested questions, or ask me about walls, obstacles, noise, GPS, localization or fusion.',
      'rb.q.wall': 'How do you know that is a wall?', 'rb.a.wall': 'I send out a chirp of sound and listen. The wall bounces it back. <strong>Longer wait, farther wall.</strong>',
      'rb.q.two': 'Why do you use two sensors?', 'rb.a.two': 'Each sensor is a little wrong in its own way. In Video 3, Rover’s wheels say 10 m and its LiDAR says 13 m. Fused together, Rover gets <strong>12.4 m</strong>, and the variance drops to 1.6 m², smaller than either 8 m² or 2 m².',
      'rb.q.noise': 'What is noise?', 'rb.a.noise': 'Noise is the small random error in every reading: GPS readings jump around even when Rover stands still. <strong>Bias</strong> is different: it pushes readings the same way every time, like GPS signals bouncing off buildings. I describe the random spread with <strong>σ (sigma)</strong>.',
      'rb.q.maths': 'Show me the maths', 'rb.a.maths': 'Distance: <code>d = (v × t) / 2</code>. Kalman gain: <code>K = σ²ₚ / (σ²ₚ + σ²ₘ)</code>. Update: <code>μ = μₚ + K(z − μₚ)</code> and <code>σ² = (1 − K) σ²ₚ</code>. Rover’s example: K = 8 / 10 = 0.8, μ = 12.4 m, σ² = 1.6 m².',
      'rb.q.avoid': 'How do you avoid obstacles?', 'rb.a.avoid': 'Three steps: <strong>detect, measure, react</strong>. My ultrasonic sensor detects an object, I measure how far away it is, and if it is too close I stop and change direction. Delivery robots and smart parking systems use the same idea.',
      'rb.q.gauss': 'What is a Gaussian?', 'rb.a.gauss': 'A Gaussian is the bell-shaped curve. Its middle, the mean <strong>μ</strong>, is my best guess. Its width, the standard deviation <strong>σ</strong>, shows how unsure I am; square it for the variance. Narrow bell, confident robot.',
      'rb.q.loc': 'What is localization?', 'rb.a.loc': 'Localization means estimating my <strong>pose</strong> on a map: position x, y and heading θ. When Rover saw a red door but there were two, it kept a probability for each door and used <strong>Bayes’ rule</strong>: 20% each became about 33% for each red door. That is Markov localization.',
      'rb.q.kalman': 'What does a Kalman filter do?', 'rb.a.kalman': 'It repeats <strong>predict, measure, correct</strong>. Moving adds doubt; a good measurement removes it. The Kalman gain K decides how far to move towards the measurement. For Rover, K = 0.8 moved the estimate from 10 m to 12.4 m without Rover moving a centimetre.',
      'rb.q.toBM': 'Explain in Bahasa Melayu', 'rb.a.toBM': 'Sure! I will speak Bahasa Melayu now.',
      'rb.q.toEN': 'Explain in English', 'rb.a.toEN': 'Sure! I am speaking English now. All menus and answers have switched.',
      'rb.q.challenge': 'Try the quiz', 'rb.a.challenge': 'Ready? Test yourself with five quick prediction questions: <a href="challenges.html">take the quiz →</a>',

      /* Reflection */
      'rf.title': 'Reflection', 'rf.whyH': 'Textbooks jump to maths before explaining what a sensor feels like.', 'rf.whyP': 'We built everything around one robot and one question, <em>“How does a robot sense the world and know where it is?”</em>, then told it at three depths, from a simple echo to Rover 67’s Kalman filter, so every learner leaves with a working mental model.', 'rf.cl1': 'Junior school · 13–15', 'rf.cl2': 'High school · Pre-U', 'rf.cl3': 'Undergraduate', 'rf.rowL': 'Language', 'rf.rowV': 'Visuals', 'rf.rowM': 'Maths', 'rf.e1a': 'Take the quiz →', 'rf.e2a': 'Watch the videos →', 'rf.e3a': 'Talk to AdamBot →', 'rf.desc': 'Why we built this site, how we told one story at three depths, what worked, what was hard, and who helped us.',
      'rf.why': 'Why we built it', 'rf.three': 'Same question, three ways', 'rf.learned': 'Three things we learned', 'rf.added': 'What we added on top',
      'rf.l1h': 'Start with something you can hear or see.', 'rf.l1': 'In Video 1, learners judge near and far by how quickly the echo comes back. No equations needed.',
      'rf.l2h': 'Add one idea at a time.', 'rf.l2': 'In Video 2 we built d = (v × t) / 2 one step at a time, from the echo to time of flight to the 1.75 ms example, so the formula felt earned.',
      'rf.l3h': 'Show the uncertainty, don’t just state it.', 'rf.l3': 'In Video 3, watching Rover 67’s belief narrow from σ² 8 m² to 1.6 m² made the drop in doubt obvious.',
      'rf.fig': 'One question, three depths: step 1 intuition, step 2 formula, step 3 theory.', 'rf.f1': 'Intuition', 'rf.f2': 'Formula', 'rf.f3': 'Theory',
      'rf.r1a': 'Everyday analogies: ears, eyes, bat echoes.', 'rf.r1b': 'Physics words: speed of sound, sound waves, echo, time of flight.', 'rf.r1c': 'Estimation theory: noise, bias, likelihood, variance.',
      'rf.r2a': 'AdamBot, echoes bouncing off boxes, bats and dolphins, and a green, yellow and red scale for go, slow down and stop.', 'rf.r2b': 'An ultrasonic echo, the 1.75 ms worked example and a robot marker with a heading arrow on a room map.', 'rf.r2c': 'Rover 67’s delivery: red doors, overlapping Gaussians and a Kalman update.',
      'rf.r3a': 'None. Just near and far.', 'rf.r3c': 'Bayes’ rule and the Kalman gain K = σ²ₚ / (σ²ₚ + σ²ₘ)',
      'rf.e1': 'Mini quiz', 'rf.e1t': 'A five-question quiz with a score at the end.',
      'rf.e2': 'Two languages', 'rf.e2t': 'English and Bahasa Melayu, with a “Words to know” glossary on every video page.', 'rf.e3': 'Ask AdamBot', 'rf.e3t': 'A friendly robot that answers questions, fully offline.',
      'rf.ack': 'Acknowledgments', 'rf.refs': 'References', 'rf.ackRefs': 'Acknowledgments and references',
      'rf.ackText': 'To the CSC4702 course instructors, our group contributors and the peer testers who watched early cuts and told us what was confusing.',
      'rf.glance': 'At a glance',
      'rf.s1': 'short videos, one per level',
      'rf.s2': 'interactive labs',
      'rf.s3': 'quiz questions',
      'rf.s4': 'languages, EN and BM',
      'rf.s5': 'topics AdamBot can answer',
      'rf.proc': 'How we worked',
      'rf.p1h': 'Plan',
      'rf.p1': 'Picked one question and three audiences, and decided what each level should take away.',
      'rf.p2h': 'Script',
      'rf.p2': 'Wrote one script per video. Video 3 follows Rover 67 from GPS noise to a Kalman update.',
      'rf.p3h': 'Build',
      'rf.p3': 'Made the videos, then this site: three labs, a quiz and Ask AdamBot, in plain HTML, CSS and JavaScript that work offline.',
      'rf.p4h': 'Test',
      'rf.p4': 'Peer testers watched early cuts and told us what was confusing.',
      'rf.p5h': 'Refine',
      'rf.p5': 'Matched every page, quiz question and answer to the final scripts, in English and Bahasa Melayu.',
      'rf.chal': 'Challenges and how we handled them',
      'rf.c1h': 'One story, three depths',
      'rf.c1': 'Each level had to stand alone yet feel connected. We kept the same robot and the same question, and changed only the language, the visuals and the maths.',
      'rf.c2h': 'Making invisible ideas visible',
      'rf.c2': 'Echoes, sensor noise and uncertainty cannot be seen, and many learners switch off as soon as a formula appears. So we turned each idea into something to try: drag an obstacle, slide a noise value, watch a curve narrow. Learners see cause and effect first, and meet the maths after.',
      'rf.c3h': 'Keeping learners engaged',
      'rf.c3': 'Watching a video is not the same as understanding it, and our audience ranged from 13-year-olds to undergraduates with different levels of English. We kept the videos short, added a quiz that explains every answer, let shy learners ask AdamBot instead of a teacher, and offered Bahasa Melayu so language is never the barrier.',
      'rf.tBook': 'Book',
      'rf.tData': 'Datasheet', 'rf.tReport': 'Report',
      'rf.apa': 'References follow APA 7th edition.'
    },

    bm: {
      'skip': 'Langkau ke kandungan',
      'noscript': 'Laman ini memerlukan JavaScript untuk togol bahasa, video dan simulasi.',
      'nav.label': 'Utama', 'nav.menu': 'Menu', 'nav.menuLabel': 'Buka atau tutup menu',
      'nav.overview': 'Utama', 'nav.videos': 'Tonton', 'nav.lab': 'Makmal', 'nav.challenges': 'Kuiz', 'nav.robot': 'Tanya AdamBot', 'nav.reflection': 'Refleksi',
      'lang.label': 'Bahasa', 'lang.en': 'English', 'lang.bm': 'Bahasa Melayu',
      'footer.left': 'Where is AdamBot? · CSC4702 Pembangunan Sistem Robotik · Sem 1 2026/2027',
      'footer.tag': 'Penderia, gabungan penderia dan penyetempatan, diceritakan dengan tiga cara.',
      'footer.nav': 'Pengaki',
      'footer.top': 'Kembali ke atas ↑',
      'title.index': 'Utama · Where is AdamBot?', 'title.gallery': 'Tonton · Where is AdamBot?', 'title.v1': 'Video 1: Kenali AdamBot · Where is AdamBot?',
      'title.v2': 'Video 2: Bagaimana AdamBot mengukur jarak? · Where is AdamBot?', 'title.v3': 'Video 3: Bagaimana AdamBot tahu di mana ia berada? · Where is AdamBot?',
      'title.lab': 'Makmal · Where is AdamBot?', 'title.challenges': 'Kuiz · Where is AdamBot?', 'title.robot': 'Tanya AdamBot · Where is AdamBot?', 'title.reflection': 'Refleksi · Where is AdamBot?',

      'hero.eyebrow': 'Penderia, gabungan penderia dan penyetempatan · CSC4702',
      'hero.h1a': 'Bagaimana robot', 'hero.h1b': 'memahami', 'hero.h1c': 'dunia.',
      'hero.intro': 'Pameran dalam talian tentang penderia (sensor), gabungan penderia (sensor fusion) dan penyetempatan (localization). Satu robot, satu soalan, diceritakan dengan tiga cara: daripada gerak hati harian kepada fizik gunaan hingga anggaran kebarangkalian.',
      'hero.ctaLab': 'Buka makmal →', 'hero.ctaVideos': 'Tonton ketiga-tiga video →',
      'radar.alt': 'Radar beranimasi: alur ultrasonik mengimbas 360 darjah setiap 6 saat dan empat sasaran berkelip apabila alur melintasinya.',
      'radar.caption': 'Rajah 1 — Imbasan ultrasonik, 360° setiap 6 s', 'radar.targets': '4 sasaran',
      'facts.format': 'Format', 'facts.formatV': '3 video, 3–5 min setiap satu', 'facts.aud': 'Khalayak', 'facts.audV': 'Rendah · Pra-U · Prasiswazah',
      'facts.hands': 'Amali', 'facts.handsV': '3 demo langsung · kuiz 5 soalan · Tanya AdamBot',
      'depths.title': 'Robot yang sama, tiga tahap', 'depths.desc': 'Satu kisah dalam tiga bab. AdamBot belajar mengesan dengan gema, kemudian mengukur jarak yang tepat, kemudian kawannya Rover 67 mengetahui di mana ia berada. Matematiknya semakin mendalam mengikut penonton.',
      'd1.kicker': 'Video 1 · Menengah rendah (13–15)', 'd1.title': 'Bagaimana robot boleh melihat dengan bunyi?',
      'd1.text': 'Kenali AdamBot, robot kecil yang menggunakan gema untuk mengesan benda sebelum dia terlanggar. Tiada formula, hanya dekat, jauh, jalan, perlahan dan berhenti.',
      'd1.anim': 'Animasi: robot menghantar denyut bunyi ke arah dinding dan gemanya kembali.',
      'd2.kicker': 'Video 2 · Menengah atas / Pra-U', 'd2.title': 'Bagaimana AdamBot mengukur jarak?',
      'd2.text': 'Gema ultrasonik dan masa penerbangan membawa kepada d = (v × t) / 2, kemudian kepada pengelakan halangan, gabungan penderia dan penyetempatan.',
      'd2.anim': 'Animasi: bar garis masa diisi oleh denyut keluar, kemudian gema.',
      'd3.kicker': 'Video 3 · Prasiswazah & profesional', 'd3.title': 'Bagaimana AdamBot tahu di mana ia berada?',
      'd3.text': 'Rover 67 menghantar bungkusan merentasi kampus. GPS yang hingar, roda yang tergelincir, petua Bayes dan penapis Kalman mengubah keraguan menjadi pose yang yakin.',
      'd3.anim': 'Animasi: dua lengkung loceng bergerak mendekat dan lengkung gabungan yang lebih sempit tumbuh di antaranya.',
      'd1.near': 'Gema cepat → dekat',
      'd1.far': 'Gema lambat → jauh',
      'ds.odo': 'odometri · σ² 8',
      'ds.lidar': 'LiDAR · σ² 2',
      'd1.try': 'Buka Makmal Junior →', 'd2.try': 'Buka Makmal Sekolah Menengah →', 'd3.try': 'Buka Makmal Prasiswazah →',
      'dp.nav': 'Pilih tahap', 'dp.seg1': '01 · Menengah rendah', 'dp.seg2': '02 · Menengah atas', 'dp.seg3': '03 · Prasiswazah', 'dp.hint': 'Tatal untuk teruskan ↓',
      'v3.fusionLead': 'Contoh kiraan daripada video',
      'fusion.kicker': 'Rover di laluan berbumbung',
      'fusion.h2': 'Dua anggaran yang tidak pasti menghasilkan satu yang <em>yakin</em>.',
      'fusion.text': 'Selepas tergelincir di atas kerikil, ramalan gerakan Rover kata 10 m (σ² = 8 m²). Padanan LiDAR dengan peta kata 13 m (σ² = 2 m²). Gandaan Kalman ialah K = 8 / (8 + 2) = 0.8, jadi anggaran bergerak 80% ke arah <strong>12.4 m</strong> dan varians turun kepada 1.6 m². Rover tidak bergerak walau satu sentimeter. Hanya anggarannya yang berubah.',
      'fusion.legA': 'Ramalan, odometri (10 m)', 'fusion.legB': 'Ukuran, LiDAR (13 m)', 'fusion.legF': 'Gabungan (12.4 m)',
      'fusion.result': 'Hasil gabungan', 'fusion.alt': 'Dua lengkung loceng: ramalan odometri pada 10 meter dengan varians 8 meter persegi, dan ukuran LiDAR pada 13 meter dengan varians 2 meter persegi. Lengkung gabungan memuncak pada 12.4 meter dan paling sempit, dengan varians 1.6 meter persegi.',
      'obj.label': 'Objektif',
      'obj.1': 'Menunjukkan penguasaan dalam pengesanan, fizik masa penerbangan (time-of-flight), model hingar dan gabungan penderia.',
      'obj.2': 'Menukar idea kejuruteraan kepada penerangan yang jelas untuk orang bukan pakar.',
      'obj.3': 'Menyediakan hab luar talian yang lengkap dengan video dan simulasi interaktif.',
      'team.label': 'Pasukan',

      'gal.title': 'Tonton ikut tahap anda',
      'gal.desc': 'Pilih tahap anda di bawah. Setiap video membuka halamannya sendiri dengan cerita penuh.', 'gal.min': 'min', 'gal.watch': 'Tonton video →',
      'gal.tag1': 'Umur 13–15 · Menengah rendah', 'gal.tag2': 'Umur 15–18 · Menengah atas', 'gal.tag3': 'Umur 18+ · Prasiswazah',
      'gal.lab1': 'Menengah rendah · gerak hati dahulu', 'gal.lab2': 'Menengah atas · fizik gunaan', 'gal.lab3': 'Prasiswazah · teori formal',
      'gal.vid1': 'Video 01', 'gal.vid2': 'Video 02', 'gal.vid3': 'Video 03',
      'v1.poster': 'Video 01 · Menengah rendah', 'v2.poster': 'Video 02 · Menengah atas', 'v3.poster': 'Video 03 · Prasiswazah',
      'v1.add': 'Tambah assets/video1.mp4 untuk dimainkan', 'v2.add': 'Tambah assets/video2.mp4 untuk dimainkan', 'v3.add': 'Tambah assets/video3.mp4 untuk dimainkan',
      'v1.posterAlt': 'Poster Video 1. Fail video belum ditambah.', 'v2.posterAlt': 'Poster Video 2. Fail video belum ditambah.', 'v3.posterAlt': 'Poster Video 3. Fail video belum ditambah.',
      'v1.videoLabel': 'Video 1: Kenali AdamBot. Bagaimana robot boleh melihat dengan bunyi?', 'v2.videoLabel': 'Video 2: Bagaimana AdamBot mengukur jarak?', 'v3.videoLabel': 'Video 3: Bagaimana AdamBot tahu di mana ia berada?',
      'v1.kicker': 'Umur 13–15 · gerak hati dahulu', 'v1.title': 'Kenali AdamBot: Bagaimana robot boleh melihat dengan bunyi?',
      'v1.desc': 'Pejamkan mata dan cuba berjalan merentasi kelas anda. Buk! Robot pun menghadapi masalah yang sama. Kenali AdamBot, robot kecil yang menggunakan gema untuk mengesan benda sebelum dia terlanggar.',
      'v1.metaphor': 'Jerit “Helo!” di dewan kosong → dengar ia kembali.',
      'v2.kicker': 'Menengah atas / Pra-U · fizik gunaan', 'v2.title': 'Bagaimana AdamBot mengukur jarak?',
      'v2.desc': 'Penderia ultrasonik dan masa penerbangan, formula jarak dengan contoh pengiraan, pengelakan halangan, serta pengenalan kepada gabungan penderia dan penyetempatan.',
      'v3.kicker': 'Prasiswazah & profesional · teori formal', 'v3.title': 'Bagaimana AdamBot tahu di mana ia berada?',
      'v3.desc': 'Ikuti Rover 67 menghantar bungkusan: hingar dan pincang GPS, gelinciran roda, petua Bayes, Gaussian dan penapis Kalman yang menggabungkan odometri dengan LiDAR.',
      'g.sensor.t': 'Penderia (sensor)', 'g.sensor.d': 'alat yang menukar cahaya, bunyi atau jarak kepada isyarat elektrik.',
      'g.ultra.t': 'Ultrasonik (ultrasonic)', 'g.ultra.d': 'bunyi di atas julat pendengaran manusia, digunakan oleh kelawar dan robot kecil untuk mengesan dinding.',
      'g.echo.t': 'Gema (echo)', 'g.echo.d': 'bunyi yang melantun daripada permukaan dan kembali kepada anda.',
      'g.tof.t': 'Masa penerbangan (time-of-flight)', 'g.tof.d': 'masa pergi dan balik satu denyut. Bahagi dua untuk jarak sehala.',
      'g.sos.t': 'Laju bunyi (speed of sound)', 'g.sos.d': 'lebih kurang 343 m/s di udara pada suhu bilik.',
      'g.usens.t': 'Penderia ultrasonik (ultrasonic sensor)', 'g.usens.d': 'penderia jarak dengan pemancar dan penerima. Ia menghantar bunyi yang terlalu tinggi untuk didengar manusia dan mengesan gemanya.',
      'g.avoid.t': 'Pengelakan halangan (obstacle avoidance)', 'g.avoid.d': 'kesan, ukur, bertindak: jika halangan terlalu dekat, robot berhenti dan menukar arah.',
      'g.var.t': 'Varians (σ²)', 'g.var.d': 'sisihan piawai dikuasaduakan. Varians yang lebih kecil bermakna anggaran lebih tepat, jadi ia menentukan sejauh mana setiap anggaran dipercayai.',
      'g.kal.t': 'Gandaan Kalman (Kalman gain, K)', 'g.kal.d': 'sejauh mana anggaran bergerak dari ramalan ke arah ukuran: K = σ²ₚ / (σ²ₚ + σ²ₘ). Dalam video, K = 0.8.',
      'g.loc.t': 'Penyetempatan dan pose', 'g.loc.d': 'menganggar pose robot pada peta: kedudukan x, y dan arah hadapan θ.',

      'vp.learn': 'Apa yang anda akan pelajari', 'vp.key': 'Idea utama',
      'vp.try': 'Cuba di makmal →', 'vp.prev': '← Video sebelumnya', 'vp.next': 'Video seterusnya →', 'vp.nav': 'Halaman video',
      'vp.back': '← Semua video', 'vp.words': 'Istilah penting', 'vp.formulas': 'Formula', 'vp.picture': 'Gambaran harian', 'vp.tryTitle': 'Kini cuba sendiri.',
      'vp.meta1': 'Video 01 · Menengah rendah (13–15)', 'vp.meta2': 'Video 02 · Menengah atas / Pra-U', 'vp.meta3': 'Video 03 · Prasiswazah & profesional',
      'v1.unitNote': 'Bunyi sangat pantas, kira-kira 1 km dalam 3 saat, jadi kotak sejauh 180 cm memantulkan gema dalam kira-kira 10 ms. Peraturan AdamBot: 155 cm atau lebih, laju ke hadapan. 85 hingga 154 cm, perlahan. Bawah 85 cm, berhenti.',
      'v2.unitNote': 'd ialah jarak dalam meter, v ialah laju bunyi (lebih kurang 343 m/s pada suhu bilik) dan t ialah masa gema pergi-balik dalam saat. Dalam video, t = 1.75 ms = 0.00175 s.',
      'v3.unitNote': 'μ dan z ialah kedudukan dalam meter, jadi varians σ² dalam meter persegi. Subskrip p ialah ramalan gerakan dan m ialah ukuran (LiDAR); z ialah nilai yang diukur. Dalam video: 10 + 0.8 × (13 − 10) = 12.4 m dan (1 − 0.8) × 8 = 1.6 m².',
      'v1.tryText': 'Seret halangan dalam Makmal Junior dan lihat bacaan AdamBot berubah. Boleh anda cari di mana dia bertukar daripada jalan kepada perlahan, dan daripada perlahan kepada berhenti?',
      'v2.tryText': 'Cuba kedua-dua idea daripada video: kira contoh 1.75 ms dalam Makmal Sekolah Menengah, kemudian gerakkan halangan dalam Makmal Junior dan lihat robot mengesan, mengukur dan bertindak.',
      'v2.try1': 'Cuba contoh 1.75 ms →', 'v2.try2': 'Cuba pengelakan halangan: kesan, ukur, bertindak →',
      'v3.tryText': 'Tetapkan hingar odometri dan LiDAR dalam demo gabungan, atau tukar ke mod Kalman 1-D untuk melihat ramal, ukur, betulkan berulang.',
     
      'v1.summary': 'Pejamkan mata dan cuba berjalan merentasi kelas anda. Buk! Robot pun menghadapi masalah yang sama. Kenali AdamBot, robot kecil yang menggunakan gema untuk mengesan benda sebelum dia terlanggar. Ketahui cara penderia ultrasonik berfungsi, jawab cabaran ringkas, kemudian cuba sendiri di Makmal Junior.',
      'v1.l1': 'Penderia ialah deria robot: kamera sebagai mata, mikrofon sebagai telinga, suis sentuh (bump switch) sebagai sentuhan.',
      'v1.l2': 'Apakah gema ultrasonik, dan bagaimana masa menunggunya memberitahu AdamBot sama ada sesuatu itu dekat atau jauh.',
      'v1.l3': 'Bagaimana AdamBot memutuskan untuk terus jalan, perlahan atau berhenti.',
      'vp.storyL': 'Kisah AdamBot', 'vp.story1': 'Bab 1 daripada 3',
      'vp.story2': 'Bab 2 daripada 3',
      'vp.story3': 'Bab 3 daripada 3',
      'vp.chN1': 'Bab 1', 'vp.chN2': 'Bab 2', 'vp.chN3': 'Bab 3', 'vp.ch1': 'Melihat dengan bunyi', 'vp.ch2': 'Mengukur jarak', 'vp.ch3': 'Mencari arah',
      'v1.story': 'AdamBot mempelajari helah pertamanya: hantar bunyi, kira masa menunggu, dan tunggu sekejap bermakna sesuatu itu dekat. Seterusnya, dalam Bab 2, dia mengetahui cara menukar masa menunggu yang singkat itu kepada jarak yang tepat.',
      'v2.story': 'Dalam Bab 1, AdamBot belajar bahawa tunggu sekejap bermakna dekat. Kini dia mahu tahu dengan tepat sedekat mana. Bab ini melihat ke dalam helahnya: matematik yang menukar gema 1.75 ms kepada 30 cm, cara dia menggunakannya untuk mengelak halangan, dan mengapa satu penderia tidak cukup untuk tahu di mana dia berada.',
      'v3.story': 'AdamBot kini boleh mengukur jarak dengan tepat. Tetapi merentasi seluruh kampus memerlukan lebih daripada satu penderia. Kenali kawan AdamBot, Rover 67, robot penghantaran yang perlu mengetahui di mana ia berada apabila GPS terpantul dan rodanya tergelincir.',
      'v1.keyText': 'AdamBot menghantar denyut bunyi yang pantas dan mengira sehingga gema kembali. Tunggu sekejap bermakna dekat. Tunggu lama bermakna jauh.',
     
      'v2.summary': 'Video ini menerangkan cara robot mengukur jarak dan memahami persekitarannya menggunakan penderia. Ia memberi tumpuan kepada penderia ultrasonik, yang menggunakan gelombang bunyi frekuensi tinggi untuk mengesan objek berhampiran dan mengira jarak melalui prinsip masa penerbangan. Kita kira formula jarak dengan satu contoh, lihat cara robot menggunakan jarak untuk mengelak halangan dalam robot penghantaran dan sistem letak kereta pintar, dan berkenalan dengan gabungan penderia dan penyetempatan menggunakan penderia ultrasonik, kamera dan pengekod roda.',
      'v2.l1': 'Menerangkan cara penderia ultrasonik mengesan objek menggunakan gelombang bunyi.',
      'v2.l2': 'Menghuraikan prinsip masa penerbangan.',
      'v2.l3': 'Menggunakan formula jarak ultrasonik untuk mengira jarak.',
      'v2.l4': 'Menerangkan cara robot menggunakan ukuran jarak untuk mengelak halangan.',
      'v2.l5': 'Menghuraikan peranan penderia ultrasonik, kamera dan pengekod roda.',
      'v2.l6': 'Menerangkan konsep asas gabungan penderia dan penyetempatan.',
      'v2.keyText': 'Darab laju bunyi dengan masa gema, kemudian bahagi dua, kerana bunyi bergerak ke objek dan kembali.',
     
      'v3.summary': 'Rover 67, robot penghantar kampus, perlu membawa bungkusan dari dewan utama ke perpustakaan. Ia ada peta, tetapi isyarat GPS memantul pada bangunan dan rodanya tergelincir di atas kerikil, jadi ia tidak pernah tahu dengan tepat di mana ia berada. Kami ikuti Rover semasa ia menganggar posenya (x, y, θ), menggunakan petua Bayes untuk mengenal pasti pintu merah yang mana di sebelahnya, menerangkan ketidakpastiannya dengan Gaussian, dan menggabungkan odometri dengan LiDAR dalam penapis Kalman satu dimensi.',
      'v3.l1': 'Mengapa hingar dan pincang GPS, serta gelinciran roda dalam odometri, bermakna tiada satu penderia boleh dipercayai sendirian.',
      'v3.l2': 'Bagaimana penyetempatan Markov mengemas kini kepercayaan dengan petua Bayes, dan bagaimana Gaussian (μ, σ²) menerangkan ketidakpastian.',
      'v3.l3': 'Bagaimana gandaan Kalman menimbang ramalan berbanding ukuran, dan mengapa ramal, ukur, betulkan mengecilkan varians.',
      'v3.keyText': 'Percayai setiap anggaran mengikut variansnya. Gandaan Kalman menggerakkan ramalan ke arah ukuran, dan varians baharu lebih kecil daripada setiap input.',
      'v3.intlTitle': 'Nota untuk penonton antarabangsa',
      'v3.intl': 'Video ini menggunakan bahasa Inggeris yang jelas, ayat pendek dan tatatanda piawai (x, y, θ, μ, σ², K). Beberapa jenaka ringan dan ungkapan harian, seperti “tricks up its sleeve”, tidak diperlukan untuk memahami matematiknya. Kami syorkan sari kata dihidupkan. Setiap nombor pada skrin sepadan dengan contoh kiraan di halaman ini.',
      'v3.scenes': 'Di dalam video',
      'v3.scenesLead': 'Sepuluh babak pendek mengikuti satu penghantaran. Setiap idea diperkenalkan apabila Rover memerlukannya.',
      'v3.s1t': 'Soalan besar',
      'v3.s1d': 'Bagaimana robot tahu di mana ia berada, sedangkan tiada siapa memberitahu bila hendak membelok atau berhenti?',
      'v3.s2t': 'Kenali Rover 67',
      'v3.s2d': 'Robot penghantar kampus membawa bungkusan dari dewan utama ke perpustakaan. Ia ada peta, tetapi di mana ia pada peta itu?',
      'v3.s3t': 'Kenapa tidak guna GPS sahaja?',
      'v3.s3d': 'Isyarat memantul pada bangunan. Bacaan melompat-lompat (hingar) dan teranjak ke satu arah (pincang), sehingga GPS meletakkan Rover di dalam bangunan.',
      'v3.s4t': 'Apa lagi yang Rover boleh guna?',
      'v3.s4d': 'Pengekod roda dan IMU mengesan gerakan Rover sendiri (propioseptif). LiDAR, kamera dan GPS mengesan dunia luar (eksteroseptif).',
      'v3.s5t': 'Apabila penderia silap',
      'v3.s5d': 'Di atas kerikil roda tergelincir. Pengekod terus mengira, jadi odometri roda menganggar jarak secara berlebihan, dan ralat bertimbun.',
      'v3.s6t': 'Memahami penyetempatan',
      'v3.s6d': 'Kedudukan x, y dan arah hadapan θ bersama-sama membentuk pose. Penyetempatan menganggar pose.',
      'v3.s7t': 'Di mana Rover mungkin berada?',
      'v3.s7d': 'Lima pintu, 20% setiap satu. Kamera nampak merah, tiga kali lebih mungkin di pintu merah, jadi petua Bayes memberi setiap pintu merah kira-kira 33%. Inilah penyetempatan Markov.',
      'v3.s8t': 'Sejauh mana Rover pasti?',
      'v3.s8d': 'LiDAR memadankan satu bucu unik dengan peta. Keraguan yang tinggal ialah Gaussian: min, sisihan piawai dan varians.',
      'v3.s9t': 'Gabungan penderia dan penapis Kalman',
      'v3.s9d': 'Ramalan 10 m (σ² 8), LiDAR 13 m (σ² 2). K = 0.8 memberi 12.4 m dengan σ² 1.6 m².',
      'v3.s10t': 'Misi selesai',
      'v3.s10d': 'Ramal, ukur, betulkan, berulang kali, sehingga bungkusan tiba di perpustakaan.',
      'g.noise.t': 'Hingar dan pincang (noise, bias)',
      'g.noise.d': 'hingar membuat bacaan melompat secara rawak; pincang menganjakkan bacaan secara konsisten ke satu arah, seperti GPS yang memantul pada dinding.',
      'g.prop.t': 'Propioseptif / eksteroseptif',
      'g.prop.d': 'penderia yang mengukur gerakan robot sendiri (pengekod, IMU) berbanding penderia yang memerhati dunia (GPS, LiDAR, kamera).',
      'g.odo.t': 'Odometri roda (wheel odometry)',
      'g.odo.d': 'menganggar jarak daripada putaran dan saiz roda. Gelinciran roda membuatnya menganggar berlebihan, dan ralat bertimbun dari masa ke masa.',
      'g.markov.t': 'Penyetempatan Markov',
      'g.markov.d': 'menyimpan kebarangkalian bagi setiap lokasi yang mungkin: setiap gerakan menyebarkannya, dan setiap pemerhatian menajamkannya dengan petua Bayes.',
      'g.gauss.t': 'Taburan Gaussian',
      'g.gauss.d': 'kepercayaan berbentuk loceng. Min μ ialah anggaran terbaik dan sisihan piawai σ ialah sebarannya.',
      'g.fusion.t': 'Gabungan penderia (sensor fusion)',
      'g.fusion.d': 'menggabungkan maklumat daripada sumber berbeza menjadi satu anggaran yang lebih baik.',
      'v3.bayesNote': 'Petua Bayes dalam video: kebarangkalian awal pintu merah 0.2, kebolehjadian 3 lawan 1, jadi P = (3 × 0.2) / (2 × 3 × 0.2 + 3 × 1 × 0.2) ≈ 0.33 bagi setiap pintu merah.',
      'v3.jLabel': 'Laluan Rover, babak demi babak',
      'v3.jAlt': 'Peta animasi: Rover 67 bergerak dari dewan utama ke perpustakaan. Bacaan GPS bertaburan di antara bangunan, rodanya tergelincir di atas kerikil, ia memeriksa dua pintu merah di bawah laluan berbumbung, dan ketidakpastiannya mengecil sebelum tiba di perpustakaan.',
      'v3.jHall': 'Dewan utama',
      'v3.jLib': 'Perpustakaan',
      'v3.jGhost': 'sangkaan odometri',
      'v3.jGps': 'GPS: di dalam?',
      'v3.jGravel': 'kerikil',
      'v3.jc0': 'Rover 67 meninggalkan dewan utama dengan sebuah bungkusan.',
      'v3.jc1': 'Di antara bangunan, bacaan GPS melompat-lompat (hingar) dan teranjak ke satu arah (pincang).',
      'v3.jc2': 'Di atas kerikil roda tergelincir, jadi odometri menyangka Rover sudah bergerak lebih jauh.',
      'v3.jc3': 'Di simpang, kedudukan sahaja tidak cukup: Rover juga perlu arah hadapan θ.',
      'v3.jc4': 'Dua pintu merah: petua Bayes mengekalkan kedua-dua kemungkinan sehingga LiDAR mengesan bucu yang unik.',
      'v3.jc5': 'Kemas kini Kalman: anggaran beralih ke arah yang ditunjukkan bukti, dan ketidakpastian mengecil.',
      'v3.jc6': 'Ramal, ukur, betulkan. Bungkusan dihantar ke perpustakaan.',
      'v3.jPause': 'Jeda',
      'v3.jPlay': 'Main',
      'v3.jStep': 'Pergi ke langkah {n}',
      'v3.jSteps': 'Langkah',
      'v3.bKicker': 'Babak 7 · Penyetempatan Markov',
      'v3.bH2': 'Pintu <em>merah</em> yang mana?',
      'v3.bText': 'Lima pintu, semuanya sama mungkin. Kamera nampak merah, dan ia tiga kali lebih mungkin melaporkan merah di pintu merah. Petua Bayes mendarab kebarangkalian awal setiap pintu dengan kebolehjadian itu, kemudian menskalakannya semula supaya jumlahnya 100%.',
      'v3.bBtn': 'Ulang: kamera nampak merah',
      'v3.bAlt': 'Lima pintu dengan bar kebarangkalian, mengikut susunan hijau, merah, hijau, merah, hijau.',
      'v3.bPrior': 'Sebelum kamera: 20% di setiap pintu.',
      'v3.bPost': 'Selepas nampak merah: kira-kira 33% di setiap pintu merah dan 11% di setiap pintu hijau. Masih dua kemungkinan kuat.',
      'v3.fReplay': 'Main semula',
      'v3.fMove': 'K = 0.8 · 80% daripada jarak',

      'lab.title': 'Pilih makmal anda',
      'lab.tabs': 'Simulasi', 'tier1': 'Umur 13–15', 'tier2': 'Pra-U', 'tier3': 'Tahun 3+',
      't1.name': 'Makmal Junior', 't2.name': 'Makmal Sekolah Menengah', 't3.name': 'Makmal Prasiswazah',
      't1.head': 'Makmal Junior · seret halangan', 't1.safe': 'Jarak selamat', 't1.caution': 'Berhati-hati', 't1.stop': 'Berhenti',
      't1.clear': 'Laluan lapang', 't1.slow': 'Perlahankan', 't1.ahead': 'Halangan di hadapan!',
      't1.dist': 'Jarak halangan', 't1.reading': 'Bacaan', 't1.delay': 'Lengah gema', 't1.pulse': 'Hantar denyut bunyi', 't1.robot': 'ADAMBOT', 't1.obstacle': 'HALANGAN',
      't1.cv': 'Makmal Junior. AdamBot di sebelah kiri menghantar denyut bunyi ke halangan sejauh {d} cm. Bacaan: {s}. Lengah gema {ms} ms. Seret halangan atau gunakan gelangsar di bawah.',
      't1.h': 'Apa yang berlaku?',
      't1.p1': 'AdamBot menghantar letusan pendek bunyi ultrasonik. Bunyi itu terkena halangan, melantun kembali, dan AdamBot mengukur berapa lama perjalanannya. Bunyi di udara bergerak lebih kurang 343 m/s, jadi lengahnya sangat kecil: pada 180 cm hanya 10.5 milisaat.',
      't1.p2': 'AdamBot menggunakan lengah itu untuk membuat keputusan. Bawah 85 cm ia berhenti (“Halangan di hadapan!”), dari 85 hingga 154 cm ia memperlahankan kelajuan, dan dari 155 cm laluannya lapang. Seret halangan dan lihat bacaan berubah.',
      't2.head': 'Makmal Sekolah Menengah · masa penerbangan', 't2.time': 'Masa pergi-balik', 't2.speed': 'Laju bunyi', 't2.distance': 'Jarak',
      't2.out': 'KELUAR', 't2.echo': 'GEMA', 't2.wall': 'dinding',
      't2.cv': 'Garis masa gema. Denyut keluar mengambil {h} ms untuk sampai ke dinding dan gema mengambil {h} ms untuk kembali, jumlahnya {t} ms.',
      't2.h': 'Cara kalkulator berfungsi',
      't2.p1': 'Penderia mengukur masa pergi-balik t: ke dinding dan kembali. Bunyi melalui jarak itu dua kali, jadi kita bahagi dua: d = (v × t) / 2.',
      't2.p2': 'Contoh daripada Video 2: gema kembali selepas 1.75 ms, iaitu 0.00175 s. Darab 343 dengan 0.00175, kemudian bahagi dua: d ≈ 0.30 m, lebih kurang 30 sentimeter.',
      't3.head': 'Makmal Prasiswazah · gabungan penderia', 't3.legA': 'A odometri', 't3.legB': 'B LiDAR', 't3.legF': 'gabungan',
      't3.m1': 'Ramalan odometri (μ₁)', 't3.s1': 'Varians odometri (σ₁²)', 't3.m2': 'Ukuran LiDAR (μ₂)', 't3.s2': 'Varians LiDAR (σ₂²)',
      't3.fm': 'Min gabungan', 't3.fs': 'Varians gabungan <span class="nc">σ²</span>',
      't3.smaller': 'Varians gabungan <strong>{n}% lebih kecil</strong> daripada penderia yang lebih baik ({a} m² → {b} m²).',
      't3.cv': 'Carta gabungan Gaussian dari 0 hingga 20 meter. Odometri pada {m1} m, LiDAR pada {m2} m. Kepercayaan gabungan memuncak pada {mu} m dengan sigma {s} m.',
      't3.howH': 'Cara ia berfungsi', 't3.howP': 'Mendarab dua Gaussian menghasilkan lengkung gabungan. Ia terletak lebih dekat dengan penderia yang variansnya lebih kecil, dan puncaknya lebih tinggi serta lebih sempit.',
      't3.eqs': 'Persamaan gabungan', 't3.eq1': 'Min gabungan (purata berpemberat)', 't3.eq2': 'Varians gabungan (sentiasa lebih kecil daripada setiap input)', 't3.eq3': 'Peratus pengurangan ketidakpastian',
      'lab.eqDist': 'Formula jarak', 'lab.eqRules': 'Peraturan pengiraan',
      't3.modeLabel': 'Mod simulasi', 't3.modeFusion': 'Gabungan dua penderia', 't3.modeKalman': 'Penapis Kalman 1-D',
      'k.intro': 'Tetapkan di mana AdamBot fikir dia berada, sejauh mana dia bergerak dan bacaan penderianya. Carta menunjukkan satu kitaran penuh: ramal, kemudian kemas kini.',
      'k.mu0': 'Anggaran awal (μ₀)', 'k.u': 'Jarak dipandu (u)', 'k.q': 'Hingar gerakan (q)', 'k.zIn': 'Bacaan penderia (z)', 'k.r': 'Hingar penderia (r)',
      'k.pm': 'Ramalan <span class="nc">μp</span>', 'k.ps': 'Ramalan <span class="nc">σp</span>', 'k.legStart': 'awal', 'k.sub': 'Ketidakpastian awal σ₀ = 0.5 m',
      'k.h': 'Cara penapis Kalman berfungsi', 'k.p1': 'Ramal: AdamBot bergerak u meter, jadi tekaan terbaiknya beralih ke μp = μ₀ + u. Roda boleh tergelincir, jadi sebaran bertambah mengikut hingar gerakan q.', 'k.p2': 'Kemas kini: penderia membaca z dengan hingar r. Gandaan Kalman K menentukan sejauh mana anggaran bergerak ke arah z. Penderia yang tepat (r kecil) menarik anggaran dengan kuat; penderia yang hingar hampir tidak menggerakkannya. Cuba jadikan r lebih besar daripada σp dan lihat K jatuh di bawah 0.5.',
      'k.note': 'K = {k}, jadi anggaran bergerak <strong>{p}% daripada jarak</strong> dari ramalan ke bacaan penderia.',
      'k.step': 'Ramal + kemas kini', 'k.reset': 'Set semula', 'k.stepN': 'Langkah', 'k.gain': 'Gandaan Kalman <span class="nc">K</span>', 'k.est': 'Anggaran <span class="nc">μ</span>', 'k.sigma': 'Ketidakpastian <span class="nc">σ</span>', 'k.z': 'Ukuran <span class="nc">z</span>',
      'k.eqs': 'Persamaan Kalman', 'k.legPrior': 'ramalan', 'k.legMeas': 'ukuran z', 'k.legPost': 'dikemas kini', 'k.truth': 'sebenar',
      'k.cv': 'Carta penapis Kalman. Ramalan {pm} m, bacaan penderia {z} m, anggaran dikemas kini {mu} m dengan sigma {s} m.',
      't3.h': 'Mengapa gabungan berkesan',
      't3.p1': 'Setiap penderia memberi satu kepercayaan: tekaan terbaik μ dan sebaran σ. Min gabungan ialah purata berpemberat, dan pemberatnya ialah songsangan varians, jadi penderia yang lebih tepat lebih diambil kira.',
      't3.p2': 'Varians gabungan sentiasa lebih kecil daripada setiap input. Dalam mod Kalman, idea yang sama berulang mengikut masa: ramal (ketidakpastian bertambah), ukur, kemas kini (ketidakpastian berkurang).',

      'ch.title': 'Bolehkah anda meramal?',
      'ch.help': 'Perlukan petunjuk? Buka makmal →', 'ch.back': '← Kembali', 'ch.next': 'Seterusnya →', 'ch.check': 'Semak jawapan saya',
      'ch.qof': 'Soalan {n} daripada {t}', 'ch.answered': '{a} dijawab', 'ch.pick': 'Pilih jawapan dahulu.',
      'ch.missing': 'Jawab semua soalan sebelum menyemak. Belum dijawab: soalan {list}.',
      'ch.panel': 'Jawapan anda', 'ch.note': 'Anda boleh menukar mana-mana jawapan sebelum menyemak. Tiada yang ditanda sehingga akhir.',
      'ch.fAhead': 'HALANGAN DI HADAPAN!', 'ch.fWall': 'DINDING', 'ch.fFused': 'σ gabungan = ?', 'ch.fSensor': 'Penderia', 'ch.fOdo': 'Odometri', 'ch.fLidar': 'LiDAR', 'ch.fSees': 'kamera: merah', 'ch.fDoor': '20% setiap satu',
      'ch.f1': 'Robot menghantar gelombang bunyi ke arah sebuah kotak pada pembaris 0 hingga 250 cm dan berkata Halangan di hadapan!',
      'ch.f2': 'Robot menghantar gelombang bunyi ke objek dan mendengar gema 1.75 ms kemudian. Bunyi bergerak pada 343 m/s. Jarak d tidak diketahui.',
      'ch.f3': 'Dua lengkung loceng: ramalan odometri Rover pada 10 m lebar (varians 8 m²); ukuran LiDAR pada 13 m lebih sempit dan tinggi (varians 2 m²).',
      'ch.f4': 'Robot menghantar gelombang bunyi ke dinding. Satu anak panah pergi ke dinding dan satu kembali.',
      'ch.f5': 'Rover menghadap lima pintu berderet: hijau, merah, hijau, merah, hijau. Setiap pintu bermula pada 20%. Kamera Rover melaporkan merah.',
      'ch.n1': 'Makmal Junior', 'ch.n2': 'Makmal Sekolah Menengah', 'ch.n3': 'Roda tergelincir', 'ch.n4': 'Bahagi dua', 'ch.n5': 'Pintu merah',
      'ch.stDone': 'dijawab', 'ch.stCur': 'soalan semasa', 'ch.stTodo': 'belum dijawab',
      'ch.complete': 'Cabaran selesai', 'ch.scoreText': 'Markah: {s} daripada {n}', 'ch.done': 'Selesai! Anda mendapat {s} daripada {n}.',
      'ch.h5': 'Sempurna. Anda berfikir seperti penderia.', 'ch.h34': 'Anda berfikir seperti penderia.', 'ch.h02': 'Permulaan yang baik. Mari kita lihat semula.',
      'ch.s5': 'Semua jawapan betul, daripada gema pertama hingga anggaran gabungan.',
      'ch.s34': 'Hampir sempurna: baca nota ringkas di bawah untuk soalan yang tersilap.',
      'ch.s02': 'Setiap jawapan di bawah ada penerangan ringkas, dan makmal membolehkan anda mencuba setiap idea.',
      'ch.your': 'Jawapan anda: {a}', 'ch.right': 'Jawapan betul: {a}', 'ch.ok': 'Betul', 'ch.no': 'Salah',
      'ch.retry': 'Cuba lagi', 'ch.lab': 'Buka makmal →', 'ch.robi': 'Tanya AdamBot →',
      'ch.k1': 'Makmal Junior', 'ch.k2': 'Makmal Sekolah Menengah', 'ch.k3': 'Makmal Prasiswazah', 'ch.k4': 'Makmal Sekolah Menengah', 'ch.k5': 'Makmal Prasiswazah',
      'ch.q1': 'Seret halangan sehingga robot berkata <strong>Halangan di hadapan!</strong> Lebih kurang berapa dekatkah ia?',
      'ch.q1a': 'Kurang daripada 85 cm', 'ch.q1b': 'Lebih kurang 150 cm', 'ch.q1c': 'Lebih daripada 250 cm',
      'ch.e1': 'Robot berhenti apabila halangan berada lebih dekat daripada 85 cm.',
      'ch.q2': 'Gema kembali selepas <strong>1.75 ms</strong>. Bunyi bergerak pada 343 m/s. Berapa jauhkah objek itu?',
      'ch.e2': 'd = (343 × 0.00175) / 2 ≈ 0.30 m, lebih kurang 30 cm.',
      'ch.q3': 'Selepas tergelincir di atas kerikil, odometri Rover meramal <strong>10 m</strong> (σ² = 8 m²). LiDAR yang dipadankan dengan peta kata <strong>13 m</strong> (σ² = 2 m²). Anggaran gabungan jatuh…',
      'ch.q3a': 'Lebih dekat dengan odometri (10 m)', 'ch.q3b': 'Lebih dekat dengan LiDAR (13 m)', 'ch.q3c': 'Tepat di tengah-tengah (11.5 m)',
      'ch.e3': 'LiDAR mempunyai varians yang lebih kecil, jadi ia diberi pemberat lebih. K = 8 / (8 + 2) = 0.8, dan 10 + 0.8 × 3 = 12.4 m.',
      'ch.q4': 'Dalam d = (v × t) / 2, mengapa kita bahagi dua?',
      'ch.q4a': 'Bunyi bergerak ke objek dan kembali', 'ch.q4b': 'Bunyi menjadi separuh laju dalam udara', 'ch.q4c': 'Penderia mempunyai dua bahagian',
      'ch.e4': 'Gelombang bunyi bergerak dua kali jarak sebenar: sekali ke arah objek dan sekali kembali ke penderia.',
      'ch.q5': 'Rover berada di sebelah salah satu daripada lima pintu, setiap satu sama mungkin. Dua daripadanya merah. Kamera nampak merah, dan ia tiga kali lebih mungkin melaporkan merah di pintu merah. Berapakah peluang Rover berada di satu pintu merah tertentu?',
      'ch.e5': 'Petua Bayes: (3 × 0.2) / (2 × 3 × 0.2 + 3 × 1 × 0.2) = 0.6 / 1.8 ≈ 33%. Itulah penyetempatan Markov dalam satu langkah.',

      'rb.title': 'Tanya AdamBot',
      'rb.hi': 'Hai, saya AdamBot.', 'rb.sub': 'Tanya saya bagaimana saya mengesan dunia',
      'rb.svg': 'AdamBot: kepala segi empat bucu bulat dengan dua mata jingga dan antena.',
      'rb.log': 'Sembang dengan AdamBot', 'rb.chips': 'Soalan cadangan', 'rb.reset': 'Set semula sembang', 'rb.typing': 'AdamBot sedang menaip…', 'rb.you': 'Anda', 'rb.robi': 'AdamBot',
      'rb.greet': 'Hai! Saya AdamBot, robot kecil dengan penderia ultrasonik dan pengekod roda. Kawan saya Rover 67 ialah bintang Video 3. Ketik soalan di bawah.',
      'rb.ready': 'Sedia membantu', 'rb.inputLabel': 'Taip soalan anda sendiri', 'rb.placeholder': 'Atau taip soalan anda sendiri…', 'rb.send': 'Hantar',
      'rb.a.unknown': 'Saya baru tahu beberapa topik. Cuba salah satu soalan cadangan, atau tanya saya tentang dinding, halangan, hingar, GPS, penyetempatan atau gabungan.',
      'rb.q.wall': 'Bagaimana kamu tahu itu dinding?', 'rb.a.wall': 'Saya menghantar bunyi ciap dan mendengar. Dinding memantulkannya kembali. <strong>Lebih lama menunggu, lebih jauh dinding.</strong>',
      'rb.q.two': 'Mengapa kamu guna dua penderia?', 'rb.a.two': 'Setiap penderia ada ralatnya sendiri. Dalam Video 3, roda Rover kata 10 m dan LiDAR kata 13 m. Apabila digabungkan, Rover dapat <strong>12.4 m</strong>, dan variansnya turun kepada 1.6 m², lebih kecil daripada 8 m² atau 2 m².',
      'rb.q.noise': 'Apakah hingar (noise)?', 'rb.a.noise': 'Hingar ialah ralat rawak kecil dalam setiap bacaan: bacaan GPS melompat-lompat walaupun Rover tidak bergerak. <strong>Pincang</strong> pula menolak bacaan ke arah yang sama setiap kali, seperti isyarat GPS yang memantul pada bangunan. Saya menerangkan sebaran rawak itu dengan <strong>σ (sigma)</strong>.',
      'rb.q.maths': 'Tunjukkan matematiknya', 'rb.a.maths': 'Jarak: <code>d = (v × t) / 2</code>. Gandaan Kalman: <code>K = σ²ₚ / (σ²ₚ + σ²ₘ)</code>. Kemas kini: <code>μ = μₚ + K(z − μₚ)</code> dan <code>σ² = (1 − K) σ²ₚ</code>. Contoh Rover: K = 8 / 10 = 0.8, μ = 12.4 m, σ² = 1.6 m².',
      'rb.q.avoid': 'Bagaimana anda mengelak halangan?', 'rb.a.avoid': 'Tiga langkah: <strong>kesan, ukur, bertindak</strong>. Penderia ultrasonik saya mengesan objek, saya mengukur jaraknya, dan jika terlalu dekat saya berhenti dan menukar arah. Robot penghantaran dan sistem letak kereta pintar menggunakan idea yang sama.',
      'rb.q.gauss': 'Apakah Gaussian?', 'rb.a.gauss': 'Gaussian ialah lengkung berbentuk loceng. Bahagian tengahnya, min <strong>μ</strong>, ialah tekaan terbaik saya. Lebarnya, sisihan piawai <strong>σ</strong>, menunjukkan betapa tidak pastinya saya; kuasaduakan untuk mendapat varians. Loceng sempit, robot yakin.',
      'rb.q.loc': 'Apakah penyetempatan (localization)?', 'rb.a.loc': 'Penyetempatan bermakna menganggar <strong>pose</strong> saya pada peta: kedudukan x, y dan arah hadapan θ. Apabila Rover nampak pintu merah tetapi ada dua, ia menyimpan kebarangkalian bagi setiap pintu dan menggunakan <strong>petua Bayes</strong>: 20% setiap satu menjadi kira-kira 33% bagi setiap pintu merah. Itulah penyetempatan Markov.',
      'rb.q.kalman': 'Apa fungsi penapis Kalman?', 'rb.a.kalman': 'Ia mengulang <strong>ramal, ukur, betulkan</strong>. Bergerak menambah keraguan; ukuran yang baik mengurangkannya. Gandaan Kalman K menentukan sejauh mana anggaran bergerak ke arah ukuran. Bagi Rover, K = 0.8 menggerakkan anggaran dari 10 m ke 12.4 m tanpa Rover bergerak walau satu sentimeter.',
      'rb.q.toBM': 'Terangkan dalam Bahasa Melayu', 'rb.a.toBM': 'Boleh! Saya kini bercakap dalam Bahasa Melayu. Semua menu dan jawapan telah ditukar.',
      'rb.q.toEN': 'Terangkan dalam Bahasa Inggeris', 'rb.a.toEN': 'Boleh! Saya akan bercakap dalam Bahasa Inggeris sekarang.',
      'rb.q.challenge': 'Cuba kuiz', 'rb.a.challenge': 'Sedia? Uji diri anda dengan lima soalan ramalan pantas: <a href="challenges.html">ambil kuiz →</a>',

      'rf.title': 'Refleksi', 'rf.whyH': 'Buku teks terus melompat kepada matematik sebelum menerangkan bagaimana penderia “berasa”.', 'rf.whyP': 'Kami membina segala-galanya di sekitar satu robot dan satu soalan, <em>“Bagaimana robot mengesan dunia dan tahu di mana ia berada?”</em>, kemudian menceritakannya pada tiga tahap, daripada gema mudah hingga penapis Kalman Rover 67, supaya setiap pelajar pulang dengan model mental yang jelas.', 'rf.cl1': 'Menengah rendah · 13–15', 'rf.cl2': 'Menengah atas · Pra-U', 'rf.cl3': 'Prasiswazah', 'rf.rowL': 'Bahasa', 'rf.rowV': 'Visual', 'rf.rowM': 'Matematik', 'rf.e1a': 'Ambil kuiz →', 'rf.e2a': 'Tonton video →', 'rf.e3a': 'Berbual dengan AdamBot →', 'rf.desc': 'Mengapa kami membina laman ini, bagaimana kami menceritakan satu kisah pada tiga tahap, apa yang berkesan, apa yang sukar, dan siapa yang membantu kami.',
      'rf.why': 'Mengapa kami membinanya', 'rf.three': 'Satu soalan, tiga cara', 'rf.learned': 'Tiga perkara yang kami pelajari', 'rf.added': 'Apa yang kami tambah',
      'rf.l1h': 'Mulakan dengan sesuatu yang boleh didengar atau dilihat.', 'rf.l1': 'Dalam Video 1, pelajar menilai dekat dan jauh berdasarkan seberapa cepat gema kembali. Tiada persamaan diperlukan.',
      'rf.l2h': 'Tambah satu idea pada satu masa.', 'rf.l2': 'Dalam Video 2 kami membina d = (v × t) / 2 satu langkah pada satu masa, daripada gema kepada masa penerbangan hingga contoh 1.75 ms, supaya formula itu terasa wajar.',
      'rf.l3h': 'Tunjukkan ketidakpastian, jangan sekadar menyatakannya.', 'rf.l3': 'Dalam Video 3, melihat kepercayaan Rover 67 mengecil daripada σ² 8 m² kepada 1.6 m² menjadikan penurunan keraguan jelas kelihatan.',
      'rf.fig': 'Satu soalan, tiga tahap: langkah 1 gerak hati, langkah 2 formula, langkah 3 teori.', 'rf.f1': 'Gerak hati', 'rf.f2': 'Formula', 'rf.f3': 'Teori',
      'rf.r1a': 'Analogi harian: telinga, mata, gema kelawar.', 'rf.r1b': 'Kosa kata fizik: laju bunyi, gelombang bunyi, gema, masa penerbangan.', 'rf.r1c': 'Teori anggaran: hingar, pincang, kebolehjadian, varians.',
      'rf.r2a': 'AdamBot, gema yang memantul dari kotak, kelawar dan ikan lumba-lumba, serta skala hijau, kuning dan merah untuk jalan, perlahan dan berhenti.', 'rf.r2b': 'Gema ultrasonik, contoh pengiraan 1.75 ms dan penanda robot dengan anak panah arah pada peta bilik.', 'rf.r2c': 'Penghantaran Rover 67: pintu merah, Gaussian bertindih dan kemas kini Kalman.',
      'rf.r3a': 'Tiada. Hanya dekat dan jauh.', 'rf.r3c': 'Petua Bayes dan gandaan Kalman K = σ²ₚ / (σ²ₚ + σ²ₘ)',
      'rf.e1': 'Kuiz mini', 'rf.e1t': 'Kuiz lima soalan dengan markah di akhir.',
      'rf.e2': 'Dua bahasa', 'rf.e2t': 'Bahasa Inggeris dan Bahasa Melayu, dengan glosari “Kata kunci” di setiap halaman video.', 'rf.e3': 'Tanya AdamBot', 'rf.e3t': 'Robot mesra yang menjawab soalan, sepenuhnya di luar talian.',
      'rf.ack': 'Penghargaan', 'rf.refs': 'Rujukan', 'rf.ackRefs': 'Penghargaan dan rujukan',
      'rf.ackText': 'Kepada pensyarah kursus CSC4702, para penyumbang kumpulan kami dan rakan penguji yang menonton rakaman awal serta memberitahu kami bahagian yang mengelirukan.',
      'rf.glance': 'Sepintas lalu',
      'rf.s1': 'video pendek, satu bagi setiap tahap',
      'rf.s2': 'makmal interaktif',
      'rf.s3': 'soalan kuiz',
      'rf.s4': 'bahasa, EN dan BM',
      'rf.s5': 'topik yang AdamBot boleh jawab',
      'rf.proc': 'Cara kami bekerja',
      'rf.p1h': 'Rancang',
      'rf.p1': 'Memilih satu soalan dan tiga kumpulan sasaran, dan menentukan apa yang perlu difahami pada setiap tahap.',
      'rf.p2h': 'Skrip',
      'rf.p2': 'Menulis satu skrip bagi setiap video. Video 3 mengikuti Rover 67 daripada hingar GPS hingga kemas kini Kalman.',
      'rf.p3h': 'Bina',
      'rf.p3': 'Menghasilkan video, kemudian laman ini: tiga makmal, kuiz dan Tanya AdamBot, dalam HTML, CSS dan JavaScript biasa yang berfungsi di luar talian.',
      'rf.p4h': 'Uji',
      'rf.p4': 'Rakan penguji menonton rakaman awal dan memberitahu kami bahagian yang mengelirukan.',
      'rf.p5h': 'Perhalus',
      'rf.p5': 'Menyelaraskan setiap halaman, soalan kuiz dan jawapan dengan skrip akhir, dalam Bahasa Inggeris dan Bahasa Melayu.',
      'rf.chal': 'Cabaran dan cara kami menanganinya',
      'rf.c1h': 'Satu kisah, tiga tahap',
      'rf.c1': 'Setiap tahap perlu berdiri sendiri tetapi tetap berkaitan. Kami mengekalkan robot dan soalan yang sama, dan hanya mengubah bahasa, visual dan matematiknya.',
      'rf.c2h': 'Menjadikan idea yang tidak kelihatan boleh dilihat',
      'rf.c2': 'Gema, hingar penderia dan ketidakpastian tidak boleh dilihat, dan ramai pelajar hilang minat sebaik sahaja formula muncul. Jadi kami jadikan setiap idea sesuatu yang boleh dicuba: seret halangan, laraskan nilai hingar, lihat lengkung menjadi sempit. Pelajar melihat sebab dan akibat dahulu, kemudian barulah matematiknya.',
      'rf.c3h': 'Mengekalkan minat pelajar',
      'rf.c3': 'Menonton video tidak sama dengan memahaminya, dan penonton kami terdiri daripada pelajar 13 tahun hingga prasiswazah dengan tahap Bahasa Inggeris yang berbeza. Kami pendekkan video, tambah kuiz yang menerangkan setiap jawapan, beri pelajar yang malu peluang bertanya kepada AdamBot, dan sediakan Bahasa Melayu supaya bahasa tidak menjadi penghalang.',
      'rf.tBook': 'Buku',
      'rf.tData': 'Lembaran data', 'rf.tReport': 'Laporan',
      'rf.apa': 'Rujukan mengikut gaya APA edisi ke-7.'
    }
  };

  /* 3. Language toggle ---------------------------------------------------- */
  var LANG_KEY = 'wair-lang';
  var lang = 'en';
  try { var saved = window.localStorage.getItem(LANG_KEY); if (saved === 'en' || saved === 'bm') lang = saved; } catch (e) { /* storage blocked: keep default */ }

  function t(key, vars) {
    var s = (STRINGS[lang] && STRINGS[lang][key]);
    if (s == null) s = STRINGS.en[key];
    if (s == null) { if (window.console) console.warn('Missing string: ' + key); return key; }
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  var langListeners = [];
  function onLang(fn) { langListeners.push(fn); }

  function applyLang() {
    document.documentElement.lang = lang === 'bm' ? 'ms' : 'en';
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':'); if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    $$('.lang-toggle button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    langListeners.forEach(function (fn) { fn(lang); });
  }
  function setLang(next) {
    if (next !== 'en' && next !== 'bm') return;
    lang = next;
    try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
    applyLang();
  }
  $$('.lang-toggle button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });

  /* 4. Header: mobile menu ------------------------------------------------ */
  (function initMenu() {
    var btn = $('.menu-btn'), nav = $('#main-nav');
    if (!btn || !nav) return;
    function close() { nav.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { close(); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !btn.contains(e.target)) close();
    });
  })();

  /* 4b. Site-wide motion helpers ------------------------------------------
     Runs before the scroll-in fade so lists it marks get observed too.
     - .stagger lists: children rise in one after another (CSS uses --i)
     - a thin reading-progress bar at the top of every page
     - the header gains a soft shadow once the page scrolls */
  (function initMotion() {
    var LISTS = '.vp-learn, .vp-words, .vp-scenes, .vcards, .rf-cols, .rf-cards, .rf-adds, .rfx-chal, .rule-list, .refs, .readouts';
    $$(LISTS).forEach(function (list) {
      list.classList.add('stagger');
      if (!list.closest('.fade-in')) list.classList.add('fade-in');
    });
    $$('.stagger').forEach(function (list) {
      Array.prototype.forEach.call(list.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 12)); });
    });
    var bar = document.createElement('div');
    bar.className = 'read-progress'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    document.body.appendChild(bar);
    var fill = bar.firstChild, header = $('.site-header'), ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.pageYOffset / max)) : 0;
      fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (header) header.classList.toggle('is-scrolled', window.pageYOffset > 8);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  /* 4c. Modern touches -----------------------------------------------------
     - cursor spotlight on cards (.spot) and a gentle 3D tilt on video cards
     - initial avatars for the team list
     - footer "back to top" */
  (function initModern() {
    var SPOT = '.vcard, .rf-cards>li, .rf-adds>li, .facts>div, .robi-chat, .sim-panel';
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    $$(SPOT).forEach(function (el) {
      el.classList.add('spot');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    if (fine && !reduced()) {
      $$('.vcard').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          el.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-4px)';
        });
        el.addEventListener('pointerleave', function () { el.style.transform = ''; });
      });
    }
    var COLORS = ['#1F3A2E', '#B5532F', '#5E7D6D', '#8C5A2E', '#2F5D50', '#9A4A2C'];
    $$('.team-row').forEach(function (row, i) {
      var name = $('.team-name', row);
      if (!name || $('.team-av', row)) return;
      var words = name.textContent.trim().split(/\s+/).filter(function (w) { return !/^(bin|binti|bte|bt)$/i.test(w); });
      var av = document.createElement('span');
      av.className = 'team-av'; av.setAttribute('aria-hidden', 'true');
      av.textContent = (words[0] || '').charAt(0) + (words[1] || '').charAt(0);
      av.style.background = COLORS[i % COLORS.length];
      var who = document.createElement('span');
      who.className = 'team-who';
      name.parentNode.insertBefore(who, name);
      who.appendChild(av); who.appendChild(name);
    });
    var top = $('.footer-top');
    if (top) top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
      var skip = $('#main'); if (skip) skip.focus({ preventScroll: true });
    });
  })();

  /* 4d. Count-up numbers (Reflection "At a glance") */
  (function initCounters() {
    var nums = $$('[data-count]');
    if (!nums.length || reduced() || !('IntersectionObserver' in window)) return;
    nums.forEach(function (el) { el.textContent = '0'; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, to = +el.getAttribute('data-count'), start = 0;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min(1, (ts - start) / 1100), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
          el.textContent = String(v);
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* 5. Scroll-in fade ----------------------------------------------------- */
  (function initFade() {
    var els = $$('.fade-in');
    if (!els.length || reduced() || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('js-fade');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* 5b. Video pages: masked line-by-line title reveal ---------------------
     Splits the h1 into its rendered lines, slides each line up inside a mask,
     then puts the plain text back so wrapping and the language toggle work. */
  (function initTitleReveal() {
    var h = $('.vp-title');
    if (!h || reduced()) return;
    h.classList.add('is-pending');
    function run() {
      var text = h.textContent.trim(), words = text.split(/\s+/);
      h.textContent = '';
      var spans = words.map(function (w, i) {
        var s = document.createElement('span');
        s.textContent = w;
        h.appendChild(s);
        if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
        return s;
      });
      var lines = [], top = null;
      spans.forEach(function (s) {
        if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
        lines[lines.length - 1].push(s.textContent);
      });
      h.textContent = '';
      lines.forEach(function (ws, i) {
        var line = document.createElement('span'), inner = document.createElement('span');
        line.className = 'line'; inner.className = 'line-inner';
        inner.textContent = ws.join(' ');
        inner.style.animationDelay = (i * 0.12) + 's';
        line.appendChild(inner); h.appendChild(line);
        if (i < lines.length - 1) h.appendChild(document.createTextNode(' '));
      });
      h.classList.remove('is-pending');
      setTimeout(function () { if ($('.line', h)) h.textContent = text; }, 900 + lines.length * 120 + 100);
    }
    var done = false;
    function go() { if (!done) { done = true; run(); } }
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 800); } else go();
  })();

  /* 6. Video players --------------------------------------------------------
     Each .player holds a hidden <video> and a designed poster. If the file
     loads, the video is shown; if it is missing or fails, the poster stays. */
  (function initPlayers() {
    $$('.player').forEach(function (player) {
      var video = $('video', player), poster = $('.poster', player);
      if (!video) return;
      var source = $('source', video);
      var done = false;
      function ok() {
        if (done) return; done = true;
        video.hidden = false; if (poster) poster.hidden = true;
        player.classList.add('has-video');
        /* replace the placeholder duration with the real one */
        if (isFinite(video.duration) && video.duration > 0) {
          var m = Math.floor(video.duration / 60), s = Math.floor(video.duration % 60);
          $$('[data-duration="' + player.getAttribute('data-video') + '"]').forEach(function (el) { el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; });
        }
      }
      function fail() {
        if (done) return; done = true;
        video.hidden = true; if (poster) poster.hidden = false;
        player.classList.add('no-video');
      }
      video.addEventListener('loadedmetadata', ok);
      video.addEventListener('error', fail);
      if (source) source.addEventListener('error', fail);
      /* Events may have fired before this script ran */
      if (video.readyState >= 1) ok();
      else if (video.networkState === 3) fail();
    });
  })();

  /* 8. Video 3: fusion example figure ---------------------------------------
     Worked example from the Rover 67 script (scene 9): odometry prediction
     10 m (σ² 8 m²), LiDAR measurement 13 m (σ² 2 m²) → K 0.8, 12.4 m, σ² 1.6 m².
     Timeline: the two beliefs slide together, the fused curve grows, then a
     marker travels from the prediction 80% of the way to the measurement. */
  (function initFusionExample() {
    var svg = $('#fusion-svg');
    if (!svg) return;
    var NS = 'http://www.w3.org/2000/svg';
    var panel = svg.closest('.fusion-panel'), replay = $('#fx-replay');
    var A = { mu: 10, s: Math.sqrt(8) }, B = { mu: 13, s: Math.sqrt(2) };
    var F = fuse(A.mu, A.s, B.mu, B.s);
    var outMu = $('#fx-mu'), outV = $('#fx-var');
    if (outMu) outMu.textContent = fmt(F.mu, 1);
    if (outV) outV.textContent = fmt(F.sigma * F.sigma, 1);
    var W = 400, X0 = 2, X1 = 21, base = 135, peak = gauss(F.mu, F.mu, F.sigma);
    var MONO = 'JetBrains Mono, ui-monospace, monospace';
    function X(m) { return (m - X0) / (X1 - X0) * W; }
    function el(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(e); return e;
    }
    function path(mu, s, k, close) {
      var d = '', n = 120;
      for (var i = 0; i <= n; i++) {
        var x = X0 + (X1 - X0) * i / n, px = X(x);
        var py = base - gauss(x, mu, s) / peak * 110 * k;
        d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
      }
      return close ? d + 'L' + W + ' ' + base + 'L0 ' + base + 'Z' : d;
    }
    var ticks = el('g', { 'font-family': MONO, 'font-size': '10', 'text-anchor': 'middle' });
    [10, 13].forEach(function (m) {
      el('line', { x1: X(m), x2: X(m), y1: base, y2: base + 5, stroke: 'var(--rule)' }, ticks);
      el('text', { x: X(m), y: base + 17, fill: 'var(--rule)' }, ticks).textContent = m + ' m';
    });
    var mark = el('g', { class: 'fx-mark' });
    var mLine = el('line', { y1: 26, y2: base, stroke: 'var(--page)', 'stroke-width': '1.2', 'stroke-dasharray': '2 3' }, mark);
    var mDot = el('circle', { cy: base, r: 4, fill: 'var(--page)' }, mark);
    var mText = el('text', { y: 18, 'text-anchor': 'middle', fill: 'var(--page)', 'font-family': MONO, 'font-size': '11' }, mark);
    var bx0 = X(10), bx1 = X(F.mu), by = base + 24;
    var bracket = el('path', { fill: 'none', stroke: 'var(--accent)', 'stroke-width': '1.5', d: 'M' + bx0 + ' ' + (by - 4) + 'V' + by + 'H' + bx1 + 'V' + (by - 4) });
    var bText = el('text', { x: bx0 - 4, y: by + 12, 'text-anchor': 'start', fill: '#CF8F78', 'font-family': MONO, 'font-size': '10' });
    function setLabels() { bText.textContent = t('v3.fMove'); }
    setLabels(); onLang(setLabels);
    var bLen = (bx1 - bx0) + 8;
    bracket.style.strokeDasharray = bLen; bracket.style.strokeDashoffset = bLen;

    var els = { a: $('#fx-a'), af: $('#fx-af'), b: $('#fx-b'), bf: $('#fx-bf'), f: $('#fx-f'), ff: $('#fx-ff') };
    function draw(p) {
      var spread = (1 - p) * 2.5;
      els.a.setAttribute('d', path(A.mu - spread, A.s, 1)); els.af.setAttribute('d', path(A.mu - spread, A.s, 1, true));
      els.b.setAttribute('d', path(B.mu + spread, B.s, 1)); els.bf.setAttribute('d', path(B.mu + spread, B.s, 1, true));
      els.f.setAttribute('d', path(F.mu, F.sigma, p)); els.ff.setAttribute('d', path(F.mu, F.sigma, p, true));
      els.f.style.opacity = els.ff.style.opacity = String(Math.min(1, p * 1.4));
    }
    function move(q) {
      var m = A.mu + (F.mu - A.mu) * q, x = X(m);
      mLine.setAttribute('x1', x); mLine.setAttribute('x2', x); mDot.setAttribute('cx', x); mText.setAttribute('x', x);
      mText.textContent = 'μ = ' + fmt(m, 1) + ' m';
      mark.style.opacity = q > 0 ? '1' : '0';
      bracket.style.strokeDashoffset = String(bLen * (1 - q));
      bText.style.opacity = String(Math.max(0, (q - 0.6) / 0.4));
    }
    function finish() { draw(1); move(1); if (panel) panel.classList.add('is-play'); }
    if (reduced() || !('IntersectionObserver' in window)) { finish(); if (replay) replay.hidden = true; return; }
    var raf = 0;
    function play() {
      cancelAnimationFrame(raf);
      if (panel) { panel.classList.remove('is-play'); void panel.offsetWidth; panel.classList.add('is-play'); }
      draw(0); move(0);
      var start = 0, D1 = 1600, D2 = 1300, GAP = 250;
      function step(ts) {
        if (!start) start = ts;
        var e = ts - start;
        var p = Math.min(1, e / D1); draw(1 - Math.pow(1 - p, 3));
        var q = Math.min(1, Math.max(0, (e - D1 - GAP) / D2)); move(1 - Math.pow(1 - q, 3));
        if (e < D1 + GAP + D2) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }
    draw(0); move(0);
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect(); play();
    }, { threshold: 0.35 });
    io.observe(svg);
    if (replay) replay.addEventListener('click', play);
  })();

  /* 8a. Video 3: animated route map ----------------------------------------
     Rover drives main hall → library through the seven beats of the script.
     A dashed ghost shows where odometry thinks Rover is; the ring around
     Rover is its uncertainty, growing with slip and shrinking at the update.
     Pauses off screen; Pause/Play and step buttons; no autoplay with reduced motion. */
  (function initJourney() {
    var root = $('#journey');
    if (!root) return;
    var svg = $('svg', root), route = $('#j-route', root), rover = $('#j-rover', root), ghost = $('#j-ghost', root);
    var ring = $('#j-ring', root), head = $('#j-heading', root), cone = $('#j-cone', root), lidar = $('#j-lidar', root), lidarLine = $('line', lidar);
    var gpsG = $('#j-gps', root), gpsIn = $('#j-gps-in', root), slip = $('#j-slip', root), tick = $('#j-tick', root);
    var q1 = $('#j-q1', root), q2 = $('#j-q2', root), corner = $('#j-corner', root), parcel = $('#j-parcel', root), trail = $('#j-trail', root);
    var cap = $('#j-cap', root), btn = $('#j-toggle', root), dots = $$('.j-step', root), bar = $('#j-bar', root);
    var L = route.getTotalLength();
    trail.style.strokeDasharray = L; trail.style.strokeDashoffset = L;
    /* [duration s, path start, path end] for each beat */
    var PH = [[1.6, 0, .06], [3.6, .06, .33], [3.2, .33, .45], [2.4, .45, .58], [3.8, .58, .80], [2.6, .80, .965], [1.6, .965, 1]];
    var HOLD = 2.2, starts = [], T = 0;
    PH.forEach(function (p) { starts.push(T); T += p[0]; });
    var TOTAL = T + HOLD;
    var NS = 'http://www.w3.org/2000/svg', gps = [];
    for (var i = 0; i < 7; i++) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '3.4'); c.setAttribute('class', 'j-gpsdot'); c.style.opacity = '0'; gpsG.appendChild(c); gps.push({ el: c, born: -9 }); }
    var gi = 0, lastSpawn = -1, time = 0, playing = false, visible = false, raf = 0, lastTs = 0, phase = -1;
    function rand(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }
    function at(s) { return route.getPointAtLength(Math.max(0, Math.min(1, s)) * L); }
    function ang(s) { var a = at(s - .004), b = at(s + .004); return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function op(e, v) { e.style.opacity = v ? (v === true ? '1' : String(v)) : '0'; }
    function setPhase(k) {
      if (k === phase) return;
      phase = k;
      cap.textContent = t('v3.jc' + k);
      cap.classList.remove('is-new'); void cap.offsetWidth; cap.classList.add('is-new');
      dots.forEach(function (d, j) { d.classList.toggle('is-on', j === k); d.classList.toggle('is-done', j < k); if (j === k) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    }
    function render(tm) {
      var k = 0; while (k < PH.length - 1 && tm >= starts[k + 1]) k++;
      var f = Math.min(1, Math.max(0, (tm - starts[k]) / PH[k][0]));
      var s = PH[k][1] + (PH[k][2] - PH[k][1]) * (k === 2 ? f : ease(f));
      if (tm >= T) { k = PH.length - 1; f = 1; s = 1; }
      setPhase(k);
      var p = at(s), a = ang(s), jig = k === 2 ? Math.sin(tm * 40) * 1.3 : 0;
      rover.setAttribute('transform', 'translate(' + (p.x + jig).toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + a.toFixed(1) + ')');
      trail.style.strokeDashoffset = String(L * (1 - s));
      bar.style.transform = 'scaleX(' + Math.min(1, tm / T).toFixed(3) + ')';
      /* odometry ghost: drifts ahead on gravel, snaps back at the Kalman update */
      var off = 0;
      if (k === 2) off = .06 * f; else if (k === 3 || k === 4) off = .06; else if (k === 5) off = .06 * (1 - ease(Math.min(1, f * 1.6)));
      var g = at(s + off);
      ghost.setAttribute('transform', 'translate(' + g.x.toFixed(1) + ' ' + g.y.toFixed(1) + ') rotate(' + ang(s + off).toFixed(1) + ')');
      op(ghost, off > .004);
      /* uncertainty ring */
      var r = 13;
      if (k === 1) r = 13 + 4 * f; else if (k === 2) r = 17 + 13 * f; else if (k === 3) r = 30; else if (k === 4) r = 30 - 6 * Math.max(0, (f - .7) / .3);
      else if (k === 5) r = 24 - 14 * ease(Math.min(1, f * 1.4)); else if (k === 6) r = 10;
      ring.setAttribute('cx', p.x.toFixed(1)); ring.setAttribute('cy', p.y.toFixed(1)); ring.setAttribute('r', r.toFixed(1));
      /* GPS scatter: noise around Rover plus a bias pushing towards the building */
      if (k === 1 && tm - lastSpawn > .28) {
        lastSpawn = tm; var o = gps[gi++ % gps.length], n = Math.floor(tm * 10);
        o.el.setAttribute('cx', (p.x + (rand(n) - .5) * 30).toFixed(1));
        o.el.setAttribute('cy', (p.y - 16 - f * 14 + (rand(n + 7) - .5) * 22).toFixed(1));
        o.born = tm;
      }
      gps.forEach(function (o) { var age = tm - o.born; o.el.style.opacity = age >= 0 && age < 1.6 ? String(1 - age / 1.6) : '0'; });
      op(gpsIn, k === 1 && f > .62);
      op(slip, k === 2 ? .5 + .5 * Math.sin(tm * 18) : 0);
      op(head, k === 3);
      /* covered walkway: camera sees red twice, then LiDAR finds the corner */
      cone.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
      op(cone, k === 4 && (f > .12 && f < .3 || f > .5 && f < .68) ? .9 : 0);
      op(q1, k === 4 && f > .22 && f < .82);
      op(q2, k === 4 && f > .58 && f < .82);
      lidarLine.setAttribute('x1', p.x.toFixed(1)); lidarLine.setAttribute('y1', p.y.toFixed(1));
      lidarLine.setAttribute('x2', '728'); lidarLine.setAttribute('y2', '66');
      op(lidar, k === 4 && f > .76);
      corner.classList.toggle('is-hit', k === 4 && f > .76 || k === 5);
      op(tick, k === 4 && f > .82 || k === 5 && f < .5);
      op(parcel, k === 6 && f > .6 || tm >= T);
    }
    function frame(ts) {
      if (!playing || !visible) { raf = 0; lastTs = 0; return; }
      if (lastTs) time += Math.min(.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (time >= TOTAL) { time = 0; lastSpawn = -1; gps.forEach(function (o) { o.born = -9; }); }
      render(time);
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (playing && visible && !raf) raf = requestAnimationFrame(frame); }
    function setPlaying(v) {
      playing = v;
      btn.textContent = t(v ? 'v3.jPause' : 'v3.jPlay');
      btn.setAttribute('aria-pressed', v ? 'false' : 'true');
      root.classList.toggle('is-paused', !v);
      kick();
    }
    function labelDots() { dots.forEach(function (d, j) { d.setAttribute('aria-label', t('v3.jStep', { n: j + 1 }) + ': ' + t('v3.jc' + j)); }); }
    btn.addEventListener('click', function () { setPlaying(!playing); });
    dots.forEach(function (d, j) {
      d.addEventListener('click', function () {
        time = starts[j] + (j === PH.length - 1 ? PH[j][0] : PH[j][0] * .55); lastSpawn = -1;
        gps.forEach(function (o) { o.born = -9; });
        render(time);
      });
    });
    onLang(function () { var k = phase; phase = -1; setPhase(k < 0 ? 0 : k); btn.textContent = t(playing ? 'v3.jPause' : 'v3.jPlay'); labelDots(); });
    labelDots();
    render(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }, { threshold: .2 }).observe(svg);
    } else visible = true;
    setPlaying(!reduced());
  })();

  /* 8c. Video 3: which red door? (scene 7) ---------------------------------
     Prior 20% each → camera sees red (likelihood 3 : 1) → posterior 33% / 11%. */
  (function initBayes() {
    var root = $('#bayes');
    if (!root) return;
    var doors = $$('.bd', root), status = $('#bayes-status', root), btn = $('#bayes-play', root);
    doors.forEach(function (d) { $('.bd-bar', d).appendChild($('.bd-pct', d)); });
    var prior = [.2, .2, .2, .2, .2], like = doors.map(function (d) { return d.classList.contains('bd--red') ? 3 : 1; });
    var z = prior.reduce(function (acc, p, i) { return acc + p * like[i]; }, 0);
    var post = prior.map(function (p, i) { return p * like[i] / z; });
    var cur = prior.slice(), state = 'prior', timers = [], raf = 0;
    function show(vals) {
      doors.forEach(function (d, i) {
        $('.bd-bar i', d).style.transform = 'scaleY(' + (vals[i] / .4).toFixed(3) + ')';
        var pct = $('.bd-pct', d);
        pct.textContent = Math.round(vals[i] * 100) + '%';
        pct.style.bottom = (vals[i] / .4 * 100).toFixed(1) + '%';
      });
    }
    function tween(from, to, ms) {
      cancelAnimationFrame(raf);
      var start = 0;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / ms), e = 1 - Math.pow(1 - p, 3);
        cur = from.map(function (v, i) { return v + (to[i] - v) * e; });
        show(cur);
        if (p < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }
    function setStatus() { status.textContent = t(state === 'post' ? 'v3.bPost' : 'v3.bPrior'); }
    onLang(setStatus);
    function run() {
      timers.forEach(clearTimeout); timers = [];
      root.classList.remove('is-flash');
      state = 'prior'; setStatus(); tween(cur, prior, 450);
      timers.push(setTimeout(function () { root.classList.add('is-flash'); }, 700));
      timers.push(setTimeout(function () { state = 'post'; setStatus(); tween(prior, post, 1100); }, 1300));
      timers.push(setTimeout(function () { root.classList.remove('is-flash'); }, 3000));
    }
    if (reduced() || !('IntersectionObserver' in window)) {
      show(post); state = 'post'; setStatus();
      btn.addEventListener('click', function () { state = state === 'post' ? 'prior' : 'post'; show(state === 'post' ? post : prior); setStatus(); });
      return;
    }
    show(prior); setStatus();
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .4 });
    io.observe(root);
    btn.addEventListener('click', run);
  })();

  /* 8e. Home: animated depth scenes ------------------------------------------
     One robot, three depths. Each scene is drawn from a clock while its slide
     is active (slideshow) or on screen (stacked layout), and restarts from the
     beginning each time it comes back into view. Reduced motion: final frame.
     1 Intuition: the wall moves near / far; a quick echo means near.
     2 Formula:   pulse out and back while t counts to 10 ms; d = (v × t) / 2.
     3 Theory:    odometry and LiDAR beliefs meet; Rover snaps to the fused mean. */
  (function initDepthScenes() {
    var scenes = $$('svg.ds');
    if (!scenes.length) return;
    var NS = 'http://www.w3.org/2000/svg';
    function q(svg, id) { return svg.querySelector('#' + id); }
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function eo(x) { x = cl(x); return 1 - Math.pow(1 - x, 3); }
    function eio(x) { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

    var build = {
      1: function (svg) {
        var out = $$('#d1-out path', svg), echo = $$('#d1-echo path', svg);
        var wall = q(svg, 'd1-wall'), flash = q(svg, 'd1-flash'), tag = q(svg, 'd1-tag'), tagT = q(svg, 'd1-tagtext');
        var fill = q(svg, 'd1-fill'), eyes = [q(svg, 'd1-eyeL'), q(svg, 'd1-eyeR')], mouth = q(svg, 'd1-mouth');
        var X0 = 100, SPEED = 210;   /* px per second, the same in both cycles */
        return {
          loop: 0,   /* set per cycle */
          render: function (t) {
            var cycle = Math.floor(t / 4.4) % 2, ct = t % 4.4;
            var wx = cycle === 0 ? 240 : 372, trip = (wx - X0) / SPEED;   /* one-way time */
            wall.setAttribute('transform', 'translate(' + wx + ' 0)');
            var dy = 112;
            out.forEach(function (p, i) {
              var lt = ct - i * .12, x = X0 + lt * SPEED, vis = lt > 0 && lt < trip;
              p.setAttribute('transform', 'translate(' + Math.min(x, wx - 4).toFixed(1) + ' ' + dy + ') scale(' + (1 + lt * .35).toFixed(2) + ')');
              p.style.opacity = vis ? String(1 - lt / trip * .5) : '0';
            });
            echo.forEach(function (p, i) {
              var lt = ct - trip - i * .12, x = wx - 4 - lt * SPEED, vis = lt > 0 && lt < trip;
              p.setAttribute('transform', 'translate(' + Math.max(x, X0).toFixed(1) + ' ' + dy + ') scale(' + (1 + (trip + lt) * .35).toFixed(2) + ')');
              p.style.opacity = vis ? String(.9 - lt / trip * .5) : '0';
            });
            var hit = ct - trip;
            flash.style.opacity = hit > 0 && hit < .35 ? String(1 - hit / .35) : '0';
            var back = ct - 2 * trip;
            fill.setAttribute('width', (300 * cl(ct / (2 * trip))).toFixed(1));
            fill.classList.toggle('is-near', cycle === 0);
            var shown = back > 0;
            tag.style.opacity = shown ? String(eo(back / .3)) : '0';
            tag.setAttribute('transform', 'translate(' + ((X0 + wx) / 2).toFixed(0) + ' ' + (40 - 6 * (1 - eo(back / .3))).toFixed(1) + ')');
            tagT.textContent = t2(cycle === 0 ? 'd1.near' : 'd1.far');
            var happy = shown && back < 1.2;
            eyes.forEach(function (e) { e.setAttribute('r', happy ? '6' : '5'); });
            mouth.setAttribute('d', happy ? 'M20 29 q10 9 20 0' : 'M20 30 q10 6 20 0');
          }
        };
      },
      2: function (svg) {
        var pulse = q(svg, 'd2-pulse'), ring = q(svg, 'd2-ring'), timer = q(svg, 'd2-timer');
        var outB = q(svg, 'd2-out'), echoB = q(svg, 'd2-echo'), dim = q(svg, 'd2-dim'), formula = q(svg, 'd2-formula');
        var A = 84, B = 366, LEG = 1.3, LOOP = 5.2;
        return {
          render: function (t) {
            var ct = t % LOOP, a = cl(ct / LEG), b = cl((ct - LEG) / LEG);
            var x = ct < LEG ? A + (B - A) * eio(a) : B - (B - A) * eio(b);
            var moving = ct < 2 * LEG;
            pulse.setAttribute('cx', x.toFixed(1));
            pulse.style.opacity = moving ? '1' : '0';
            pulse.classList.toggle('is-echo', ct >= LEG);
            var rp = (ct - LEG) / .5;
            ring.setAttribute('cx', B); ring.setAttribute('r', (6 + 18 * cl(rp)).toFixed(1));
            ring.style.opacity = rp > 0 && rp < 1 ? String(1 - rp) : '0';
            timer.textContent = 't = ' + fmt(1.75 * cl(ct / (2 * LEG)), 2) + ' ms';
            outB.setAttribute('width', (200 * a).toFixed(1));
            echoB.setAttribute('width', (200 * b).toFixed(1));
            var f = (ct - 2 * LEG - .15) / .5;
            formula.style.opacity = String(.35 + .65 * eo(f));
            formula.classList.toggle('is-on', f > 0);
            dim.style.opacity = String(eo((ct - 2 * LEG - .45) / .5));
          }
        };
      },
      3: function (svg) {
        var M0 = 4, M1 = 19, BASE = 140, H = 110;
        function X(m) { return 30 + (m - M0) / (M1 - M0) * 380; }
        var A = { mu: 10, s: Math.sqrt(8) }, B = { mu: 13, s: Math.sqrt(2) }, F = fuse(A.mu, A.s, B.mu, B.s);
        var peak = gauss(F.mu, F.mu, F.sigma);
        function curve(mu, s, k, close) {
          var d = '';
          for (var i = 0; i <= 90; i++) {
            var m = M0 + (M1 - M0) * i / 90, y = BASE - gauss(m, mu, s) / peak * H * k;
            d += (i ? 'L' : 'M') + X(m).toFixed(1) + ' ' + y.toFixed(1);
          }
          return close ? d + 'L' + X(M1) + ' ' + BASE + 'L' + X(M0) + ' ' + BASE + 'Z' : d;
        }
        var g = { a: q(svg, 'd3-a'), af: q(svg, 'd3-af'), b: q(svg, 'd3-b'), bf: q(svg, 'd3-bf'), f: q(svg, 'd3-f'), ff: q(svg, 'd3-ff') };
        var la = q(svg, 'd3-la'), lb = q(svg, 'd3-lb'), rover = q(svg, 'd3-rover'), ghost = q(svg, 'd3-ghost'), read = q(svg, 'd3-read');
        var ticks = q(svg, 'd3-ticks');
        [[10, '10'], [13, '13'], [F.mu, '12.4 m']].forEach(function (p, i) {
          var l = document.createElementNS(NS, 'line');
          l.setAttribute('x1', X(p[0])); l.setAttribute('x2', X(p[0])); l.setAttribute('y1', BASE); l.setAttribute('y2', BASE + 5);
          l.setAttribute('class', i === 2 ? 'ds-tick ds-tick--f' : 'ds-tick');
          var tx = document.createElementNS(NS, 'text');
          tx.setAttribute('x', X(p[0])); tx.setAttribute('y', i === 2 ? BASE - H - 8 : BASE + 17); tx.setAttribute('text-anchor', 'middle');
          if (i === 2) tx.setAttribute('class', 'ds-tick-f');
          tx.textContent = p[1];
          ticks.appendChild(l); ticks.appendChild(tx);
        });
        var fTick = $$('.ds-tick--f, .ds-tick-f', ticks);
        la.setAttribute('x', X(A.mu) - 58); la.setAttribute('y', BASE - 58);
        lb.setAttribute('x', X(B.mu) + 52); lb.setAttribute('y', 26);
        var LOOP = 6;
        return {
          render: function (t) {
            var ct = t % LOOP;
            var pa = eo(ct / 1.1), pb = eo((ct - .35) / 1.1), pf = eo((ct - 1.6) / 1), pm = eio((ct - 2.7) / 1.1);
            var fade = ct > 5.4 ? 1 - (ct - 5.4) / .6 : 1;
            var ax = A.mu - 4 * (1 - pa), bx = B.mu + 4 * (1 - pb);
            g.a.setAttribute('d', curve(ax, A.s, 1)); g.af.setAttribute('d', curve(ax, A.s, 1, true));
            g.b.setAttribute('d', curve(bx, B.s, 1)); g.bf.setAttribute('d', curve(bx, B.s, 1, true));
            g.a.style.opacity = g.af.style.opacity = String(pa * fade);
            g.b.style.opacity = g.bf.style.opacity = String(pb * fade);
            g.f.setAttribute('d', curve(F.mu, F.sigma, pf)); g.ff.setAttribute('d', curve(F.mu, F.sigma, pf, true));
            g.f.style.opacity = g.ff.style.opacity = String(Math.min(1, pf * 1.5) * fade);
            la.style.opacity = String(pa * fade * (1 - .6 * pf)); lb.style.opacity = String(pb * fade * (1 - .6 * pf));
            var m = A.mu + (F.mu - A.mu) * pm;
            rover.setAttribute('transform', 'translate(' + X(m).toFixed(1) + ' 180)');
            ghost.setAttribute('transform', 'translate(' + X(A.mu).toFixed(1) + ' 180)');
            ghost.style.opacity = String(pm > 0 ? .9 * fade : 0);
            read.style.opacity = String(eo((ct - 3.4) / .5) * fade);
            fTick.forEach(function (e) { e.style.opacity = String(eo((ct - 3.3) / .4) * fade); });
          }
        };
      }
    };
    function t2(k) { return t(k); }

    var items = scenes.map(function (svg) {
      var mk = build[svg.getAttribute('data-scene')];
      return { svg: svg, slide: svg.closest('.depth'), scene: mk(svg), t: 0, active: false, onScreen: false };
    });
    var track = $('#depths');
    if (reduced()) {
      var FINAL = { 1: 3.3, 2: 4.6, 3: 4.6 };
      items.forEach(function (it) { it.scene.render(FINAL[it.svg.getAttribute('data-scene')]); });
      onLang(function () { items.forEach(function (it) { it.scene.render(FINAL[it.svg.getAttribute('data-scene')]); }); });
      return;
    }
    items.forEach(function (it) { it.scene.render(0); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { items.forEach(function (it) { if (it.svg === e.target) it.onScreen = e.isIntersecting; }); });
        kick();
      }, { threshold: .15 });
      items.forEach(function (it) { io.observe(it.svg); });
    } else items.forEach(function (it) { it.onScreen = true; });
    var raf = 0, last = 0;
    function frame(ts) {
      var dt = last ? Math.min(.05, (ts - last) / 1000) : 0;
      last = ts;
      var slideshow = track && track.classList.contains('is-slideshow'), any = false;
      items.forEach(function (it) {
        var act = it.onScreen && (!slideshow || it.slide.classList.contains('is-active'));
        if (act && !it.active) it.t = 0;   /* restart each time the scene comes back */
        it.active = act;
        if (act) { it.t += dt; it.scene.render(it.t); any = true; }
      });
      if (any) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    window.addEventListener('scroll', kick, { passive: true });
    kick();
  })();

  /* 8b. Home: scroll-driven level slideshow ----------------------------------
     The tiers stack by default. On screens 800px and wider, without reduced
     motion, .is-slideshow turns #depths into a tall track with a sticky stage.
     Normal page scrolling drives it: no preventDefault, no scroll-jacking. */
  (function initDepths() {
    var track = $('#depths');
    if (!track || !window.matchMedia || !window.requestAnimationFrame) return;
    var stage = $('.depths-stage', track), slides = $$('.depth', track), segs = $$('.depths-seg', track);
    var bar = $('.depths-progress', track), hint = $('.depths-hint', track);
    var fills = segs.map(function (b) { return $('.seg-fill', b); });
    var N = slides.length, active = -1, on = false, ticking = false, lastW = 0, lastH = 0;
    var wide = window.matchMedia('(min-width: 800px)');

    function offset() { return parseFloat(getComputedStyle(stage).top) || 0; }   /* sticky top: stage is centred in the viewport */
    function measure() { track.style.setProperty('--stage-h', stage.offsetHeight + 'px'); }
    function range() { return track.offsetHeight - stage.offsetHeight; }
    function trackTop() { return track.getBoundingClientRect().top + window.pageYOffset; }
    function progress() {
      var r = range();
      return r > 0 ? clamp((window.pageYOffset + offset() - trackTop()) / r, 0, 1) : 0;
    }
    function setActive(i) {
      if (i === active) return;
      active = i;
      slides.forEach(function (s, k) {
        var is = k === i;
        s.classList.toggle('is-active', is);
        s.classList.toggle('is-past', k < i);
        if (is) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
        $$('a, button', s).forEach(function (el) { if (is) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', '-1'); });
      });
      segs.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      hint.classList.toggle('is-hidden', i === N - 1);
    }
    function update() {
      ticking = false;
      if (!on) return;
      var p = progress();
      setActive(Math.min(N - 1, Math.floor(p * N)));
      fills.forEach(function (f, k) { f.style.transform = 'scaleX(' + clamp(p * N - k, 0, 1) + ')'; });
    }
    function onScroll() { if (on && !ticking) { ticking = true; requestAnimationFrame(update); } }
    function goTo(i) {
      /* +1px so Math.floor(progress * 3) lands inside slide i */
      var y = trackTop() - offset() + range() * i / N + 1;
      window.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
    }
    function overflowing() {
      var head = parseFloat(getComputedStyle(track).getPropertyValue('--head-offset')) || 0;
      return stage.offsetHeight > window.innerHeight - head;
    }
    function enable() {
      track.classList.add('is-slideshow');
      bar.hidden = false;
      on = true; active = -1;
      measure();
      if (overflowing()) { disable(); return; }   /* slide taller than the viewport: keep the stacked layout */
      update();
    }
    function disable() {
      on = false; active = -1;
      track.classList.remove('is-slideshow');
      track.style.removeProperty('--stage-h');
      bar.hidden = true;
      slides.forEach(function (s) {
        s.classList.remove('is-active', 'is-past');
        s.removeAttribute('aria-hidden');
        $$('a, button', s).forEach(function (el) { el.removeAttribute('tabindex'); });
      });
      fills.forEach(function (f) { f.style.transform = ''; });
    }
    function decide() {
      var want = wide.matches && !reduced();
      if (!want) { if (on) disable(); }
      else if (on) { measure(); if (overflowing()) disable(); else update(); }
      /* Only retry after a real size change, so mobile toolbar resizes cannot toggle the layout mid-scroll */
      else if (window.innerWidth !== lastW || window.innerHeight > lastH + 80) enable();
      lastW = window.innerWidth; lastH = window.innerHeight;
    }

    segs.forEach(function (b, k) {
      b.addEventListener('click', function () { goTo(k); });
      b.addEventListener('keydown', function (e) {
        var next = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : -1;
        if (next < 0 || next >= N) return;
        segs[next].focus();
        goTo(next);
      });
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    var resizeQueued = false;
    window.addEventListener('resize', function () {
      if (resizeQueued) return;
      resizeQueued = true;
      requestAnimationFrame(function () { resizeQueued = false; decide(); });
    }, { passive: true });
    if (wide.addEventListener) wide.addEventListener('change', decide); else if (wide.addListener) wide.addListener(decide);
    onReducedChange(decide);
    /* Re-measure once web fonts have loaded (text height can change) */
    window.addEventListener('load', function () { if (on) { measure(); update(); } });
    decide();
  })();

  /* 9. Lab ------------------------------------------------------------------ */

  /* Canvas helper: high-DPI backing store, redraws on resize */
  function makeCanvas(canvas, draw) {
    var ctx = canvas.getContext('2d');
    var st = { w: 0, h: 0, dpr: 1, ctx: ctx };
    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var w = Math.round(r.width), h = Math.round(r.height);
      if (w < 2 || h < 2) return;
      if (w !== st.w || h !== st.h || dpr !== st.dpr) {
        st.w = w; st.h = h; st.dpr = dpr;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      draw();
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    window.addEventListener('resize', resize);
    st.resize = resize;
    return st;
  }
  /* rAF loop that pauses when the page is hidden */
  var loops = [];
  function makeLoop(step) {
    var id = 0, last = 0, running = false, wanted = false;
    function frame(ts) {
      if (!running) return;
      var dt = last ? Math.min(64, ts - last) : 16; last = ts;
      if (step(dt) === false) { running = false; wanted = false; return; }
      id = requestAnimationFrame(frame);
    }
    var L = {
      start: function () { wanted = true; if (running || document.hidden) return; running = true; last = 0; id = requestAnimationFrame(frame); },
      stop: function () { wanted = false; running = false; cancelAnimationFrame(id); },
      pause: function () { running = false; cancelAnimationFrame(id); },
      resume: function () { if (wanted && !running) { running = true; last = 0; id = requestAnimationFrame(frame); } }
    };
    loops.push(L);
    return L;
  }
  document.addEventListener('visibilitychange', function () {
    loops.forEach(function (L) { if (document.hidden) L.pause(); else L.resume(); });
  });
  function setFill(input) {
    var min = +input.min, max = +input.max, v = +input.value;
    input.style.setProperty('--fill', ((v - min) / (max - min) * 100) + '%');
  }
  function font(size, weight) { return (weight || 400) + ' ' + size + 'px "JetBrains Mono", ui-monospace, Consolas, monospace'; }
  /* Gaussian curve on a canvas */
  function drawGauss(ctx, mu, s, X, Y, x0, x1, opts) {
    var n = 200;
    ctx.beginPath();
    for (var i = 0; i <= n; i++) {
      var x = x0 + (x1 - x0) * i / n, px = X(x), py = Y(gauss(x, mu, s));
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    if (opts.fill) {
      ctx.save(); ctx.lineTo(X(x1), Y(0)); ctx.lineTo(X(x0), Y(0)); ctx.closePath();
      ctx.fillStyle = opts.fill; ctx.fill(); ctx.restore();
      ctx.beginPath();
      for (var j = 0; j <= n; j++) {
        var xx = x0 + (x1 - x0) * j / n;
        if (j) ctx.lineTo(X(xx), Y(gauss(xx, mu, s))); else ctx.moveTo(X(xx), Y(gauss(xx, mu, s)));
      }
    }
    ctx.setLineDash(opts.dash || []);
    ctx.lineWidth = opts.width || 1.5; ctx.strokeStyle = opts.stroke; ctx.stroke(); ctx.setLineDash([]);
  }

  var lab = $('#lab');
  var sims = {};
  /* Colours for drawing on the deep green lab panels */
  var D = { line: '#F2EEE3', soft: 'rgba(242,238,227,.62)', faint: 'rgba(242,238,227,.14)', label: 'rgba(242,238,227,.72)',
            accText: '#CF8F78', creamFill: 'rgba(242,238,227,.09)', accFill: alpha(C.accent, 0.32), slate: '#36524E', mint: '#8FD9AE' };
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* Tabs (ARIA tabs pattern with arrow keys) */
  (function initTabs() {
    var list = $('[role="tablist"]');
    if (!list) return;
    var tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach(function (tb) {
        var on = tb === tab, panel = document.getElementById(tb.getAttribute('aria-controls'));
        tb.setAttribute('aria-selected', on ? 'true' : 'false');
        tb.tabIndex = on ? 0 : -1;
        if (panel) panel.hidden = !on;
        var sim = sims[tb.getAttribute('aria-controls')];
        if (sim) { if (on) sim.show(); else sim.hide(); }
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tb, i) {
      tb.addEventListener('click', function () { select(tb); if (history.replaceState) try { history.replaceState(null, '', '#' + tb.getAttribute('aria-controls')); } catch (e) { /* file:// may refuse */ } });
      tb.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, j = -1;
        if (k === 'ArrowRight') j = (i + 1) % n; else if (k === 'ArrowLeft') j = (i - 1 + n) % n; else if (k === 'Home') j = 0; else if (k === 'End') j = n - 1;
        if (j >= 0) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    var start = tabs[0], hash = (location.hash || '').slice(1);
    tabs.forEach(function (tb) { if (tb.getAttribute('aria-controls') === hash) start = tb; });
    lab.__selectStart = function () { select(start); };
  })();

  /* Junior lab: echo and obstacle */
  (function initTier1() {
    var canvas = $('#cv-t1');
    if (!canvas) return;
    var slider = $('#t1-dist'), outDist = $('#t1-dist-out'), outRead = $('#t1-reading'), outDelay = $('#t1-delay'), head = $('#t1-status'), btn = $('#t1-pulse');
    var d = +slider.value, phase = 0.25, visible = false, dragging = false;
    function status(cm) { return cm < 85 ? 'stop' : (cm < 155 ? 'caution' : 'clear'); }
    function geom(w) { var x0 = Math.min(104, w * 0.2), x1 = w - 30; return { x0: x0, span: x1 - x0 }; }
    function obsX(w) { var g = geom(w); return g.x0 + (d / 320) * g.span; }
    var cv = makeCanvas(canvas, draw);
    function draw() {
      var ctx = cv.ctx, w = cv.w, h = cv.h; if (!w) return;
      ctx.clearRect(0, 0, w, h);
      var cy = Math.round(h * 0.4), g = geom(w), ox = obsX(w), st = status(d), small = w < 420;
      /* centre line */
      ctx.strokeStyle = D.faint; ctx.lineWidth = 1.5; ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(g.x0 - 10, cy + 0.5); ctx.lineTo(w - 16, cy + 0.5); ctx.stroke(); ctx.setLineDash([]);
      /* robot */
      var rx = small ? 14 : 26, rw = small ? 40 : 48, rh = small ? 32 : 38, ry = cy - rh / 2;
      ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx + rw / 2, ry); ctx.lineTo(rx + rw / 2, ry - 10); ctx.stroke();
      ctx.fillStyle = D.line; ctx.beginPath(); ctx.arc(rx + rw / 2, ry - 12, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E7E3D2'; rrect(ctx, rx, ry, rw, rh, 9); ctx.fill();
      ctx.fillRect(rx - 5, cy - 7, 5, 14); ctx.fillRect(rx + rw, cy - 7, 5, 14);
      ctx.fillStyle = '#1F3A2E'; rrect(ctx, rx + 7, ry + 9, rw - 14, rh - 18, 6); ctx.fill();
      ctx.fillStyle = D.mint; ctx.beginPath(); ctx.arc(rx + rw * 0.36, cy, 3.2, 0, Math.PI * 2); ctx.arc(rx + rw * 0.64, cy, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = D.label; ctx.font = font(11, 500); ctx.textBaseline = 'top'; ctx.textAlign = 'center';
      ctx.fillText(t('t1.robot'), rx + rw / 2, ry + rh + 10);
      /* obstacle */
      var ow = 26, oh = 74;
      ctx.fillStyle = '#E7E3D2'; rrect(ctx, ox, cy - oh / 2, ow, oh, 6); ctx.fill();
      ctx.fillStyle = '#B9B49F'; ctx.fillRect(ox + 9, cy - 10, 2, 20); ctx.fillRect(ox + 15, cy - 10, 2, 20);
      if (st === 'stop') { ctx.strokeStyle = C.accent; ctx.lineWidth = 2; rrect(ctx, ox - 5, cy - oh / 2 - 5, ow + 10, oh + 10, 9); ctx.stroke(); }
      ctx.textAlign = 'center'; ctx.fillStyle = D.line; ctx.font = font(11, 500);
      ctx.fillText(t('t1.obstacle'), ox + ow / 2, cy + oh / 2 + 10);
      ctx.fillStyle = D.label; ctx.font = font(11);
      ctx.fillText(d + ' cm', ox + ow / 2, cy + oh / 2 + 26);
      /* ruler */
      var ry2 = h - 40;
      ctx.strokeStyle = D.soft; ctx.lineWidth = 1;
      for (var cm = 0; cm <= 300; cm += 10) {
        var tx = Math.round(g.x0 + cm / 320 * g.span) + 0.5, big = cm % 50 === 0;
        ctx.beginPath(); ctx.moveTo(tx, ry2 - (big ? 8 : 4)); ctx.lineTo(tx, ry2 + (big ? 2 : 0)); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(g.x0, ry2 + 0.5); ctx.lineTo(g.x0 + 300 / 320 * g.span, ry2 + 0.5); ctx.stroke();
      var mx = Math.round(g.x0 + d / 320 * g.span) + 0.5;
      ctx.strokeStyle = D.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, ry2 - 12); ctx.lineTo(mx, ry2 + 3); ctx.stroke();
      ctx.font = font(11); ctx.textBaseline = 'top';
      var stepL = small ? 100 : 50;
      for (var lc = 0; lc <= 300; lc += stepL) {
        var lx = g.x0 + lc / 320 * g.span;
        if (Math.abs(lx - mx) < (small ? 40 : 48)) continue;
        ctx.fillStyle = D.label; ctx.fillText(lc + ' cm', lx, ry2 + 10);
      }
      ctx.fillStyle = D.line; ctx.font = font(11, 600); ctx.fillText(d + ' cm', mx, ry2 + 10);
      /* pulse: out (accent) then echo back (cream) */
      var p = phase % 1, x, r = 18, sx = rx + rw + 10;
      if (p < 0.5) {
        x = sx + (ox - 6 - sx) * (p / 0.5);
        arc(ctx, x, cy, r, false, C.accent, 1 - p * 0.6);
        if (x - 10 > sx) arc(ctx, x - 10, cy, r * 0.8, false, C.accent, 0.4);
        if (x - 20 > sx) arc(ctx, x - 20, cy, r * 0.62, false, C.accent, 0.22);
      } else {
        x = ox - 6 - (ox - 6 - sx) * ((p - 0.5) / 0.5);
        arc(ctx, x, cy, r, true, D.line, 0.9 - (p - 0.5));
        if (x + 10 < ox) arc(ctx, x + 10, cy, r * 0.8, true, D.line, 0.35);
      }
    }
    function arc(ctx, x, y, r, back, color, alpha) {
      ctx.save(); ctx.globalAlpha = Math.max(0, alpha); ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (back) ctx.arc(x + r, y, r, Math.PI - 0.7, Math.PI + 0.7); else ctx.arc(x - r, y, r, -0.7, 0.7);
      ctx.stroke(); ctx.restore();
    }
    function update() {
      setFill(slider);
      var st = status(d), ms = echoDelayMs(d);
      outDist.textContent = d + ' cm'; slider.setAttribute('aria-valuetext', d + ' cm');
      outRead.textContent = t(st === 'stop' ? 't1.ahead' : st === 'caution' ? 't1.slow' : 't1.clear');
      outDelay.textContent = fmt(ms, 1) + ' ms';
      head.textContent = t(st === 'stop' ? 't1.stop' : st === 'caution' ? 't1.caution' : 't1.safe');
      head.className = 'figbox-pill is-' + st;
      outRead.setAttribute('data-st', st);
      canvas.setAttribute('aria-label', t('t1.cv', { d: d, s: outRead.textContent, ms: fmt(ms, 1) }));
      draw();
    }
    var loop = makeLoop(function (dt) {
      var cycle = 500 + d * 6; /* visual speed, not real time */
      phase += dt / cycle;
      draw();
    });
    slider.addEventListener('input', function () { d = +slider.value; update(); });
    btn.addEventListener('click', function () { phase = 0; if (reduced()) { phase = 0.25; } draw(); if (visible && !reduced()) loop.start(); });
    function setFromX(clientX) {
      var r = canvas.getBoundingClientRect(), g = geom(cv.w);
      var v = Math.round(((clientX - r.left - 13) - g.x0) / g.span * 320);
      v = clamp(v, +slider.min, +slider.max);
      if (v !== d) { d = v; slider.value = String(v); update(); }
    }
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; canvas.classList.add('dragging');
      if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      setFromX(e.clientX);
    });
    canvas.addEventListener('pointermove', function (e) { if (dragging) setFromX(e.clientX); });
    function endDrag() { dragging = false; canvas.classList.remove('dragging'); }
    canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
    onLang(update);
    onReducedChange(function () { if (reduced()) { loop.stop(); phase = 0.25; draw(); } else if (visible) loop.start(); });
    sims['tier1'] = {
      show: function () { visible = true; cv.resize(); if (!reduced()) loop.start(); },
      hide: function () { visible = false; loop.stop(); }
    };
    update();
  })();

  /* High school lab: time-of-flight calculator */
  (function initTier2() {
    var canvas = $('#cv-t2');
    if (!canvas) return;
    var sTime = $('#t2-time'), oTime = $('#t2-time-out'), oV = $('#t2-speed'), oD = $('#t2-distance'), eq = $('#t2-eq');
    var visible = false, phase = 0;
    var cv = makeCanvas(canvas, draw);
    function vals() { var tm = +sTime.value, v = 343; return { tm: tm, v: v, d: v * (tm / 1000) / 2 }; }
    function draw() {
      var ctx = cv.ctx, w = cv.w, h = cv.h; if (!w) return;
      var k = vals();
      ctx.clearRect(0, 0, w, h);
      var x0 = 8, x1 = w - 8, scale = (x1 - x0) / 12, by = 24, bh = 34;
      var xm = x0 + k.tm / 2 * scale, xe = x0 + k.tm * scale;
      ctx.save(); rrect(ctx, x0, by, xe - x0, bh, 6); ctx.clip();
      ctx.fillStyle = D.slate; ctx.fillRect(x0, by, xm - x0, bh);
      ctx.fillStyle = C.accent; ctx.fillRect(xm, by, xe - xm, bh);
      ctx.restore();
      ctx.font = font(11, 600); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
      if (xm - x0 > 46) ctx.fillText(t('t2.out'), x0 + 12, by + bh / 2);
      if (xe - xm > 50) ctx.fillText(t('t2.echo'), xm + 12, by + bh / 2);
      ctx.textAlign = 'right'; ctx.font = font(13);
      if (xm - x0 > 110) { ctx.fillStyle = D.label; ctx.fillText('→', xm - 10, by + bh / 2); }
      if (xe - xm > 110) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText('←', xe - 10, by + bh / 2); }
      /* travelling pulse */
      if (!reduced()) {
        var p = phase % 1, px = x0 + p * (xe - x0);
        ctx.fillStyle = D.line; ctx.beginPath(); ctx.arc(px, by - 9, 5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(242,238,227,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, by - 9, 8, 0, Math.PI * 2); ctx.stroke();
      }
      /* axis */
      var ay = by + bh + 32;
      ctx.strokeStyle = D.soft; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, ay + 0.5); ctx.lineTo(x1, ay + 0.5); ctx.stroke();
      var labels = [[x0, '0 ms TX'], [xm, fmt(k.tm / 2, 3) + ' ms ' + t('t2.wall')], [xe, fmt(k.tm, 2) + ' ms RX']];
      ctx.font = font(11); ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillStyle = D.label;
      var lastEnd = -Infinity, row = 0;
      labels.forEach(function (L, i) {
        ctx.strokeStyle = D.line; ctx.beginPath(); ctx.moveTo(L[0] + 0.5, ay - 6); ctx.lineTo(L[0] + 0.5, ay + 6); ctx.stroke();
        var tw = ctx.measureText(L[1]).width, lx = i === 0 ? L[0] : clamp(L[0] - tw / 2, x0, x1 - tw);
        row = (lx < lastEnd + 8) ? row + 1 : 0;
        ctx.fillText(L[1], lx, ay + 12 + row * 16);
        lastEnd = lx + tw;
      });
    }
    function update() {
      setFill(sTime);
      var k = vals();
      oTime.textContent = fmt(k.tm, 2) + ' ms'; sTime.setAttribute('aria-valuetext', fmt(k.tm, 2) + ' ms');
      oV.textContent = k.v + ' m/s';
      oD.textContent = fmt(k.d, 2) + ' m';
      eq.textContent = 'd = (' + k.v + ' m/s × ' + fmt(k.tm / 1000, 5) + ' s) / 2 ≈ ' + fmt(k.d, 2) + ' m';
      canvas.setAttribute('aria-label', t('t2.cv', { h: fmt(k.tm / 2, 3), t: fmt(k.tm, 2) }));
      draw();
    }
    var loop = makeLoop(function (dt) { phase += dt / 1800; draw(); });
    sTime.addEventListener('input', update);
    onLang(update);
    onReducedChange(function () { if (reduced()) { loop.stop(); draw(); } else if (visible) loop.start(); });
    sims['tier2'] = {
      show: function () { visible = true; cv.resize(); if (!reduced()) loop.start(); },
      hide: function () { visible = false; loop.stop(); }
    };
    update();
  })();

  /* Undergraduate lab: two-sensor fusion + 1-D Kalman homing */
  (function initTier3() {
    var canvas = $('#cv-t3');
    if (!canvas) return;
    var s = { m1: $('#t3-m1'), s1: $('#t3-s1'), m2: $('#t3-m2'), s2: $('#t3-s2') };
    var o = { m1: $('#t3-m1-out'), s1: $('#t3-s1-out'), m2: $('#t3-m2-out'), s2: $('#t3-s2-out'), fm: $('#t3-fm'), fs: $('#t3-fs'), note: $('#t3-note') };
    var fusionUI = $('#t3-fusion-ui'), kalmanUI = $('#t3-kalman-ui'), legF = $('#t3-legend-fusion'), legK = $('#t3-legend-kalman'), head = $('#t3-head-right');
    var modeBtns = $$('[data-t3-mode]');
    var eqF = $('#t3-eqs-fusion'), eqK = $('#t3-eqs-kalman'), exF = $('#t3-exp-fusion'), exK = $('#t3-exp-kalman');
    var mode = 'fusion', visible = false;
    var X0 = 0, X1 = 20;
    /* displayed (tweened) values */
    var cur = null, target = null;
    /* Kalman: one predict + update cycle, every input set by the user */
    var S0 = 0.5;
    var ks = { mu0: $('#k-mu0'), u: $('#k-u'), q: $('#k-q'), z: $('#k-z'), r: $('#k-r') };
    var ko = { mu0: $('#k-mu0-out'), u: $('#k-u-out'), q: $('#k-q-out'), z: $('#k-z-out'), r: $('#k-r-out'),
      pm: $('#k-pm'), ps: $('#k-ps'), K: $('#k-gain'), mu: $('#k-mu'), s: $('#k-sigma'), note: $('#k-note') };
    function kCalc(v) {
      var pm = v.mu0 + v.u, pv = S0 * S0 + v.q * v.q, K = pv / (pv + v.r * v.r);
      return { m0: v.mu0, pm: pm, ps: Math.sqrt(pv), z: v.z, r: v.r, K: K, mu: pm + K * (v.z - pm), s: Math.sqrt((1 - K) * pv) };
    }
    function kRead() { return kCalc({ mu0: +ks.mu0.value, u: +ks.u.value, q: +ks.q.value, z: +ks.z.value, r: +ks.r.value }); }
    function kCopy(o) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; }
    var ktarget = kRead(), kshow = kRead();

    function readTarget() { return { m1: +s.m1.value, s1: +s.s1.value, m2: +s.m2.value, s2: +s.s2.value }; }
    target = readTarget(); cur = { m1: target.m1, s1: target.s1, m2: target.m2, s2: target.s2 };
    var cv = makeCanvas(canvas, draw);

    function frame(w, h) {
      var L = 14, R = 14, T = 34, B = 30;
      var X = function (x) { return L + (x - X0) / (X1 - X0) * (w - L - R); };
      return { L: L, R: R, T: T, B: B, X: X, base: h - B };
    }
    function axes(ctx, f, w, h) {
      ctx.font = font(11); ctx.textBaseline = 'top'; ctx.textAlign = 'center';
      for (var m = X0; m <= X1; m += (X1 - X0 > 10 ? 4 : 2)) {
        var x = Math.round(f.X(m)) + 0.5;
        ctx.strokeStyle = D.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, f.T - 10); ctx.lineTo(x, f.base); ctx.stroke();
        ctx.fillStyle = D.label; ctx.fillText(m + 'm', x, f.base + 10);
      }
      ctx.strokeStyle = D.soft; ctx.beginPath(); ctx.moveTo(f.L - 6, f.base + 0.5); ctx.lineTo(w - f.R + 6, f.base + 0.5); ctx.stroke();
    }
    function marker(ctx, f, x, label, color, top, left) {
      var px = Math.round(f.X(x)) + 0.5;
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, f.base); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = color; ctx.font = font(12); ctx.textBaseline = 'bottom';
      var tw = ctx.measureText(label).width;
      ctx.textAlign = 'left'; ctx.fillText(label, clamp(left ? px - 6 - tw : px + 6, 2, cv.w - tw - 2), top - 2);
    }
    function draw() {
      var ctx = cv.ctx, w = cv.w, h = cv.h; if (!w) return;
      ctx.clearRect(0, 0, w, h);
      var f = frame(w, h);
      axes(ctx, f, w, h);
      if (mode === 'fusion') {
        var F = fuse(cur.m1, cur.s1, cur.m2, cur.s2);
        var ymax = Math.max(gauss(0, 0, F.sigma), gauss(0, 0, cur.s1), gauss(0, 0, cur.s2)) * 1.08;
        var Y = function (v) { return f.base - v / ymax * (f.base - f.T - 14); };
        drawGauss(ctx, cur.m1, cur.s1, f.X, Y, X0, X1, { stroke: D.line, fill: D.creamFill, width: 2 });
        drawGauss(ctx, cur.m2, cur.s2, f.X, Y, X0, X1, { stroke: D.soft, fill: D.creamFill, dash: [5, 4], width: 1.75 });
        drawGauss(ctx, F.mu, F.sigma, f.X, Y, X0, X1, { stroke: C.accent, fill: D.accFill, width: 2.75 });
        var Ft = fuse(target.m1, target.s1, target.m2, target.s2);
        marker(ctx, f, F.mu, 'μ = ' + fmt(Ft.mu, 2) + ' m', D.accText, f.T + 4);
      } else {
        var k = kshow;
        var ymax2 = Math.max(gauss(0, 0, k.s), gauss(0, 0, k.r), gauss(0, 0, k.ps), gauss(0, 0, S0)) * 1.08;
        var Y2 = function (v) { return f.base - v / ymax2 * (f.base - f.T - 14); };
        drawGauss(ctx, k.m0, S0, f.X, Y2, X0, X1, { stroke: D.faint, dash: [2, 4], width: 1.5 });
        drawGauss(ctx, k.pm, k.ps, f.X, Y2, X0, X1, { stroke: D.soft, dash: [5, 4], width: 1.75 });
        drawGauss(ctx, k.z, k.r, f.X, Y2, X0, X1, { stroke: D.line, fill: D.creamFill, width: 2 });
        drawGauss(ctx, k.mu, k.s, f.X, Y2, X0, X1, { stroke: C.accent, fill: D.accFill, width: 2.75 });
        marker(ctx, f, k.z, 'z = ' + fmt(ktarget.z, 1) + ' m', D.line, f.T + 22, k.z < k.mu);
        marker(ctx, f, k.mu, 'μ = ' + fmt(ktarget.mu, 2) + ' m', D.accText, f.T + 4, k.z >= k.mu);
      }
    }
    function updateFusion() {
      Object.keys(s).forEach(function (k) { setFill(s[k]); });
      target = readTarget();
      o.m1.textContent = fmt(target.m1, 1) + ' m'; o.m2.textContent = fmt(target.m2, 1) + ' m';
      o.s1.textContent = fmt(target.s1 * target.s1, 1) + ' m²'; o.s2.textContent = fmt(target.s2 * target.s2, 1) + ' m²';
      Object.keys(s).forEach(function (k) { s[k].setAttribute('aria-valuetext', o[k].textContent); });
      var F = fuse(target.m1, target.s1, target.m2, target.s2);
      var best = Math.min(target.s1, target.s2) * Math.min(target.s1, target.s2), fv = F.sigma * F.sigma, pct = (best - fv) / best * 100;
      o.fm.textContent = fmt(F.mu, 2) + ' m'; o.fs.textContent = fmt(fv, 1) + ' m²';
      o.note.innerHTML = t('t3.smaller', { n: Math.round(pct), a: fmt(best, 1), b: fmt(fv, 1) });
      o.note.setAttribute('data-pct', String(Math.round(pct)));
      if (mode === 'fusion') canvas.setAttribute('aria-label', t('t3.cv', { m1: fmt(target.m1, 1), m2: fmt(target.m2, 1), mu: fmt(F.mu, 2), s: fmt(F.sigma, 2) }));
      kick();
    }
    function updateKalman() {
      Object.keys(ks).forEach(function (k) { setFill(ks[k]); });
      ktarget = kRead();
      ko.mu0.textContent = fmt(+ks.mu0.value, 1) + ' m'; ko.u.textContent = fmt(+ks.u.value, 1) + ' m';
      ko.q.textContent = fmt(+ks.q.value, 2) + ' m'; ko.z.textContent = fmt(+ks.z.value, 1) + ' m'; ko.r.textContent = fmt(+ks.r.value, 2) + ' m';
      Object.keys(ks).forEach(function (k) { ks[k].setAttribute('aria-valuetext', ko[k].textContent); });
      var T = ktarget;
      ko.pm.textContent = fmt(T.pm, 2) + ' m'; ko.ps.textContent = fmt(T.ps, 2) + ' m'; ko.K.textContent = fmt(T.K, 2);
      ko.mu.textContent = fmt(T.mu, 2) + ' m'; ko.s.textContent = fmt(T.s, 2) + ' m';
      ko.note.innerHTML = t('k.note', { k: fmt(T.K, 2), p: Math.round(T.K * 100) });
      if (mode === 'kalman') canvas.setAttribute('aria-label', t('k.cv', { pm: fmt(T.pm, 2), z: fmt(T.z, 1), mu: fmt(T.mu, 2), s: fmt(T.s, 2) }));
      kick();
    }
    /* tween towards target, then stop the loop */
    var loop = makeLoop(function (dt) {
      var a = 1 - Math.exp(-dt / 90), moving = false;
      function ease(obj, tgt) {
        Object.keys(tgt).forEach(function (k) {
          var dlt = tgt[k] - obj[k];
          if (Math.abs(dlt) > 1e-4) { obj[k] += dlt * a; moving = true; } else obj[k] = tgt[k];
        });
      }
      if (mode === 'fusion') ease(cur, target); else ease(kshow, ktarget);
      draw();
      return moving;
    });
    function kick() {
      if (reduced() || !visible) {
        cur = { m1: target.m1, s1: target.s1, m2: target.m2, s2: target.s2 };
        kshow = kCopy(ktarget);
        draw();
      } else loop.start();
    }
    function setMode(m) {
      mode = m;
      modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t3-mode') === m ? 'true' : 'false'); });
      fusionUI.hidden = m !== 'fusion'; kalmanUI.hidden = m !== 'kalman';
      legF.hidden = m !== 'fusion'; legK.hidden = m !== 'kalman';
      canvas.closest('.sim').classList.toggle('is-kalman', m === 'kalman');
      eqF.hidden = exF.hidden = m !== 'fusion'; eqK.hidden = exK.hidden = m !== 'kalman';
      head.textContent = m === 'fusion' ? 'σ_fused < min(σ₁, σ₂)' : 'K = σp² / (σp² + r²)';
      if (m === 'fusion') updateFusion(); else updateKalman();
      draw();
    }
    Object.keys(s).forEach(function (k) { s[k].addEventListener('input', updateFusion); });
    modeBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-t3-mode')); }); });
    Object.keys(ks).forEach(function (k) { ks[k].addEventListener('input', updateKalman); });
    onLang(function () { updateFusion(); updateKalman(); });
    sims['tier3'] = {
      show: function () { visible = true; cv.resize(); kick(); },
      hide: function () { visible = false; loop.stop(); }
    };
    updateFusion(); updateKalman();
  })();

  if (lab && lab.__selectStart) lab.__selectStart();

  /* 10. Quiz -----------------------------------------------------------
     Answers are checked by value (data-correct), never by position, so the
     shuffled order cannot break the marking. Score is kept in memory only. */
  (function initChallenges() {
    /* Five questions, one at a time. Nothing is marked until "Check my answers".
       Options are shuffled per attempt and judged by value, never by position. */
    var root = $('#quiz');
    if (!root) return;
    var Q = [
      { tier: 'ch.k1', q: 'ch.q1', ex: 'ch.e1', name: 'ch.n1', lab: 'tier1', opts: [{ v: 'under85', k: 'ch.q1a', ok: true }, { v: 'about150', k: 'ch.q1b' }, { v: 'over250', k: 'ch.q1c' }] },
      { tier: 'ch.k2', q: 'ch.q2', ex: 'ch.e2', name: 'ch.n2', lab: 'tier2', opts: [{ v: '0.30', lit: '0.30 m', ok: true }, { v: '0.60', lit: '0.60 m' }, { v: '0.15', lit: '0.15 m' }] },
      { tier: 'ch.k3', q: 'ch.q3', ex: 'ch.e3', name: 'ch.n3', lab: 'tier3', opts: [{ v: 'closerB', k: 'ch.q3b', ok: true }, { v: 'closerA', k: 'ch.q3a' }, { v: 'middle', k: 'ch.q3c' }] },
      { tier: 'ch.k4', q: 'ch.q4', ex: 'ch.e4', name: 'ch.n4', lab: 'tier2', opts: [{ v: 'twice', k: 'ch.q4a', ok: true }, { v: 'slower', k: 'ch.q4b' }, { v: 'parts', k: 'ch.q4c' }] },
      { tier: 'ch.k5', q: 'ch.q5', ex: 'ch.e5', name: 'ch.n5', lab: 'tier3', opts: [{ v: '20', lit: '20%' }, { v: '33', lit: '≈ 33%', ok: true }, { v: '60', lit: '60%' }] }
    ];
    var N = Q.length, cur = 0, order = [], answers = [], swapTimer = 0, countRaf = 0, finished = false;
    var stage = $('#quiz-stage'), qEl = $('#quiz-question'), optsEl = $('#quiz-opts'), meta = $('#quiz-meta'), countEl = $('#quiz-count');
    var segs = $$('.quiz-segs span', root), list = $('#quiz-list'), msg = $('#quiz-msg'), hint = $('#quiz-hint');
    var back = $('#quiz-back'), next = $('#quiz-next'), results = $('#results');

    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)); var tmp = a[i]; a[i] = a[k]; a[k] = tmp; } return a; }
    function label(o) { return o.k ? t(o.k) : o.lit; }
    function optOf(qi, v) { for (var i = 0; i < Q[qi].opts.length; i++) if (Q[qi].opts[i].v === v) return Q[qi].opts[i]; return null; }
    function isRight(qi) { var o = optOf(qi, answers[qi]); return !!(o && o.ok); }
    function answeredCount() { return answers.filter(function (a) { return a != null; }).length; }
    function missing() { var m = []; answers.forEach(function (a, i) { if (a == null) m.push(i + 1); }); return m; }

    /* Side panel rows (built once, updated in place) */
    var rows = Q.map(function (q, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'quiz-row';
      b.innerHTML = '<span class="quiz-row-num" aria-hidden="true">' + (i + 1) + '</span><span class="quiz-row-name"></span><span class="quiz-row-st" aria-hidden="true"></span><span class="visually-hidden quiz-row-sr"></span>';
      b.addEventListener('click', function () { if (i !== cur) go(i, i > cur ? 1 : -1); });
      li.appendChild(b); list.appendChild(li);
      return b;
    });

    function renderChrome() {
      meta.textContent = t('ch.qof', { n: cur + 1, t: N }) + ' · ' + t(Q[cur].tier);
      countEl.textContent = t('ch.answered', { a: answeredCount() });
      segs.forEach(function (s, i) {
        s.classList.toggle('is-current', i === cur);
        s.classList.toggle('is-answered', i !== cur && answers[i] != null);
      });
      rows.forEach(function (b, i) {
        var st = i === cur ? 'cur' : answers[i] != null ? 'done' : 'todo';
        b.setAttribute('data-state', st);
        if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        $('.quiz-row-name', b).textContent = t(Q[i].name);
        $('.quiz-row-st', b).textContent = st === 'done' ? '✓' : st === 'cur' ? '●' : '—';
        $('.quiz-row-sr', b).textContent = ', ' + t('ch.qof', { n: i + 1, t: N }) + ', ' + t(st === 'done' ? 'ch.stDone' : st === 'cur' ? 'ch.stCur' : 'ch.stTodo');
      });
      back.hidden = cur === 0;
      next.textContent = t(cur === N - 1 ? 'ch.check' : 'ch.next');
      next.classList.toggle('is-idle', answers[cur] == null);
      hint.setAttribute('href', 'lab.html#' + Q[cur].lab);
    }
    function syncOptions() {
      var btns = $$('.quiz-opt', optsEl), any = answers[cur] != null;
      btns.forEach(function (b, i) {
        var on = b.getAttribute('data-value') === answers[cur];
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.tabIndex = on || (!any && i === 0) ? 0 : -1;
      });
    }

    /* Question figures: static line drawings on the deep green panel (no answers shown) */
    var CREAM = '#F2EEE3', SOFT = 'rgba(242,238,227,.78)', S = 1, narrow = window.matchMedia('(max-width:599px)');
    function txt(x, y, s, size, anchor, fill) { return '<text x="' + x + '" y="' + y + '" font-size="' + ((size || 14) * S).toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '" fill="' + (fill || SOFT) + '">' + s + '</text>'; }
    function robot(x, y) {
      return '<g transform="translate(' + x + ' ' + y + ')">' +
        '<line x1="30" y1="2" x2="30" y2="12" stroke="' + CREAM + '" stroke-width="2"/><circle cx="30" cy="3" r="3.5" fill="var(--accent)"/>' +
        '<rect x="6" y="12" width="48" height="30" rx="8" fill="#E7E3D2"/>' +
        '<circle cx="21" cy="27" r="8" fill="#1F3A2E"/><circle cx="21" cy="27" r="4.5" fill="var(--accent)"/>' +
        '<circle cx="39" cy="27" r="8" fill="#1F3A2E"/><circle cx="39" cy="27" r="4.5" fill="var(--accent)"/>' +
        '<rect x="12" y="46" width="36" height="26" rx="6" fill="#E7E3D2"/><rect x="19" y="52" width="22" height="8" rx="2" fill="#5E7D6D"/>' +
        '<circle cx="19" cy="76" r="5" fill="#8A857C"/><circle cx="41" cy="76" r="5" fill="#8A857C"/></g>';
    }
    function arcs(xs, y, h) {
      return xs.map(function (x, i) { return '<path d="M' + x + ' ' + (y - h - i * 3) + ' Q' + (x + 12 + i) + ' ' + y + ' ' + x + ' ' + (y + h + i * 3) + '" fill="none" stroke="' + (i % 2 ? 'var(--accent)' : CREAM) + '" stroke-width="2" stroke-linecap="round"/>'; }).join('');
    }
    function arrow(x1, x2, y, col, dash) {
      var d = x2 > x1 ? -1 : 1;
      return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + col + '" stroke-width="2"' + (dash ? ' stroke-dasharray="6 6"' : '') + '/>' +
        '<path d="M' + (x2 + 9 * d) + ' ' + (y - 6) + ' L' + x2 + ' ' + y + ' L' + (x2 + 9 * d) + ' ' + (y + 6) + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
    }
    function wall(x) {
      var s = '<rect x="' + x + '" y="22" width="22" height="96" fill="rgba(242,238,227,.12)" stroke="' + CREAM + '" stroke-width="1.5"/>';
      for (var y = 30; y < 118; y += 14) s += '<line x1="' + x + '" y1="' + (y + 8) + '" x2="' + (x + 22) + '" y2="' + y + '" stroke="' + SOFT + '" stroke-width="1"/>';
      return s + txt(x + 11, 138, t('ch.fWall'), 12);
    }
    function curve(mu, sig, x0, x1, m0, m1, base, peak, col, fill) {
      var pts = [], sx = function (m) { return x0 + (m - m0) / (m1 - m0) * (x1 - x0); };
      for (var m = m0; m <= m1 + 1e-9; m += (m1 - m0) / 120) pts.push(sx(m).toFixed(1) + ' ' + (base - peak * Math.exp(-0.5 * Math.pow((m - mu) / sig, 2))).toFixed(1));
      return '<path d="M' + sx(m0) + ' ' + base + ' L' + pts.join(' L') + ' L' + sx(m1) + ' ' + base + ' Z" fill="' + fill + '" stroke="none"/>' +
        '<path d="M' + pts.join(' L') + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>';
    }
    function axis(x0, x1, m0, m1, base, ticks) {
      var s = '<line x1="' + x0 + '" y1="' + base + '" x2="' + x1 + '" y2="' + base + '" stroke="' + SOFT + '" stroke-width="1.2"/>';
      ticks.forEach(function (m) { var x = x0 + (m - m0) / (m1 - m0) * (x1 - x0); s += '<line x1="' + x + '" y1="' + base + '" x2="' + x + '" y2="' + (base + 6) + '" stroke="' + SOFT + '"/>' + txt(x, base + 22, m + ' m', 13); });
      return s;
    }
    var FIGS = [
      function () {   /* 1: Junior lab question */
        var s = robot(22, 34), x0 = 110, k = 1.8;
        s += arcs([92, 116, 140, 164, 188], 61, 14);
        for (var cm = 0; cm <= 250; cm += 10) { var x = x0 + cm * k, big = cm % 50 === 0; s += '<line x1="' + x + '" y1="' + (big ? 112 : 116) + '" x2="' + x + '" y2="122" stroke="' + SOFT + '" stroke-width="' + (big ? 1.4 : 1) + '"/>'; if (big) s += txt(x, 142, cm + ' cm', 13); }
        s += '<line x1="' + x0 + '" y1="122" x2="' + (x0 + 250 * k) + '" y2="122" stroke="' + SOFT + '" stroke-width="1.2"/>';
        var bx = x0 + 70 * k;   /* front face of the box */
        s += '<path d="M' + bx + ' 62 L' + (bx + 10) + ' 52 L' + (bx + 60) + ' 52 L' + (bx + 50) + ' 62 Z" fill="#D6D1BF"/><path d="M' + (bx + 50) + ' 62 L' + (bx + 60) + ' 52 L' + (bx + 60) + ' 98 L' + (bx + 50) + ' 108 Z" fill="#B9B49F"/>' +
             '<rect x="' + bx + '" y="62" width="50" height="46" fill="#E7E3D2"/><line x1="' + (bx + 25) + '" y1="62" x2="' + (bx + 25) + '" y2="74" stroke="#8A857C" stroke-width="2"/>';
        var label = t('ch.fAhead'), bw = Math.max(196, label.length * 0.6 * 15 * S + 28), bh = 34 * Math.max(1, S * 0.85), lx = Math.min(bx + 76, 594 - bw), by = 75 - bh / 2;
        s += '<rect x="' + lx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="6" fill="rgba(242,238,227,.1)" stroke="rgba(242,238,227,.35)"/>' +
             '<path d="M' + lx + ' 70 L' + (lx - 10) + ' 75 L' + lx + ' 80" fill="#1F3A2E" stroke="rgba(242,238,227,.35)"/>' + txt(lx + bw / 2, 75 + 5.4 * S, label, 15, 'middle', CREAM);
        return s;
      },
      function () {   /* 2: High school lab question */
        var s = robot(22, 34) + wall(530);
        s += arrow(96, 524, 54, 'var(--accent)') + arrow(524, 96, 84, CREAM, true);
        s += txt(310, 42, 't = 1.75 ms', 15, 'middle', CREAM) + txt(310, 108, 'v = 343 m/s', 14);
        s += '<line x1="96" y1="126" x2="524" y2="126" stroke="' + SOFT + '"/><line x1="96" y1="120" x2="96" y2="132" stroke="' + SOFT + '"/><line x1="524" y1="120" x2="524" y2="132" stroke="' + SOFT + '"/>' +
             '<rect x="' + (310 - 32 * S) + '" y="114" width="' + 64 * S + '" height="24" fill="#1F3A2E"/>' + txt(310, 131, 'd = ?', 14, 'middle', CREAM);
        return s;
      },
      function () {   /* 3: Rover fuses odometry and LiDAR (Video 3, scene 9) */
        var x0 = 40, x1 = 560, m0 = 2, m1 = 20, base = 118, s = '';
        var sx = function (m) { return x0 + (m - m0) / (m1 - m0) * (x1 - x0); };
        s += curve(10, Math.sqrt(8), x0, x1, m0, m1, base, 40, CREAM, 'rgba(242,238,227,.1)');
        s += curve(13, Math.sqrt(2), x0, x1, m0, m1, base, 80, 'var(--accent)', 'rgba(181,83,47,.22)');
        s += axis(x0, x1, m0, m1, base, [4, 7, 10, 13, 16, 19]);
        s += txt(sx(10) - 70, 66, t('ch.fOdo') + ' · σ² 8', 13, 'middle', CREAM) + txt(sx(13) + 78, 34, t('ch.fLidar') + ' · σ² 2', 13, 'middle', CREAM);
        return s;
      },
      function () {   /* 4: why divide by two? */
        var s = robot(22, 34) + wall(530);
        s += arrow(96, 524, 54, 'var(--accent)') + arrow(524, 96, 84, CREAM, true);
        s += txt(310, 42, '→ d', 15, 'middle', CREAM) + txt(310, 112, '← d', 15, 'middle', CREAM);
        s += txt(310, 134, 'd + d = 2d', 14, 'middle', CREAM);
        return s;
      },
      function () {   /* 5: which red door? (Video 3, scene 7) */
        var s = '', cols = ['#5E7D6D', 'var(--accent)', '#5E7D6D', 'var(--accent)', '#5E7D6D'];
        cols.forEach(function (c, i) {
          var x = 190 + i * 78;
          s += '<rect x="' + x + '" y="30" width="44" height="72" rx="3" fill="' + c + '" stroke="' + CREAM + '" stroke-width="1.2"/>' +
               '<circle cx="' + (x + 36) + '" cy="68" r="2.6" fill="' + CREAM + '"/>' + txt(x + 22, 124, '?', 15, 'middle', CREAM);
        });
        s += '<line x1="180" y1="102" x2="580" y2="102" stroke="' + SOFT + '" stroke-width="1.2"/>';
        s += robot(22, 34) + txt(52, 142, t('ch.fSees'), 13, 'middle', CREAM) + txt(384, 146, t('ch.fDoor'), 12);
        return s;
      }
    ];
    function renderFig() {
      var f = $('#quiz-fig');
      if (!f) return;
      S = narrow.matches ? 1.45 : 1;   /* bigger figure text on phones so it stays legible */
      f.innerHTML = '<svg viewBox="0 0 600 156" role="img" aria-label="' + t('ch.f' + (cur + 1)).replace(/"/g, '&quot;') + '" font-family="JetBrains Mono, ui-monospace, monospace">' + FIGS[cur]() + '</svg>';
    }
    function renderQuestion() {
      qEl.innerHTML = t(Q[cur].q);   /* trusted strings from STRINGS only */
      renderFig();
      optsEl.innerHTML = '';
      order[cur].forEach(function (o, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'quiz-opt';
        b.setAttribute('role', 'radio');
        b.setAttribute('data-value', o.v);
        b.innerHTML = '<span class="quiz-badge" aria-hidden="true">' + 'ABC'.charAt(i) + '</span><span class="quiz-opt-text"></span><span class="quiz-tick" aria-hidden="true">✓</span>';
        $('.quiz-opt-text', b).textContent = label(o);
        b.addEventListener('click', function () { pick(o.v); });
        b.addEventListener('keydown', function (e) {
          var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
          if (!d) return;
          e.preventDefault();   /* stop the page scrolling while moving inside the radio group */
          var k = (i + d + order[cur].length) % order[cur].length;
          pick(order[cur][k].v);
          $$('.quiz-opt', optsEl)[k].focus();
        });
        optsEl.appendChild(b);
      });
      syncOptions();
    }
    function pick(v) {
      answers[cur] = v;
      syncOptions();
      var b = $('.quiz-opt[data-value="' + v + '"]', optsEl);
      if (b && !reduced()) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
      msg.textContent = '';
      renderChrome();
    }
    function render() { renderQuestion(); renderChrome(); }

    /* Slide the question out and the next one in (reverse when going back) */
    function go(k, dir, focusQuestion) {
      if (k < 0 || k >= N) return;
      msg.textContent = '';
      clearTimeout(swapTimer);
      var apply = function () { cur = k; render(); if (focusQuestion !== false) qEl.focus({ preventScroll: true }); };
      if (reduced()) { apply(); return; }
      stage.style.transition = 'transform .25s ease, opacity .25s ease';
      stage.style.transform = 'translateX(' + (-40 * dir) + 'px)';
      stage.style.opacity = '0';
      swapTimer = setTimeout(function () {
        apply();
        stage.style.transition = 'none';
        stage.style.transform = 'translateX(' + (40 * dir) + 'px)';
        void stage.offsetWidth;
        stage.style.transition = 'transform .35s cubic-bezier(.2,.8,.2,1), opacity .35s cubic-bezier(.2,.8,.2,1)';
        stage.style.transform = '';
        stage.style.opacity = '';
      }, 250);
    }

    next.addEventListener('click', function () {
      if (cur < N - 1) {
        if (answers[cur] == null) { msg.textContent = t('ch.pick'); return; }
        go(cur + 1, 1);
        return;
      }
      var m = missing();
      if (m.length) {
        if (m[0] - 1 !== cur) go(m[0] - 1, -1);   /* go() clears the message first, so set it afterwards */
        msg.textContent = t('ch.missing', { list: m.join(', ') });
        return;
      }
      showResults();
    });
    back.addEventListener('click', function () { go(cur - 1, -1); });

    /* Results ------------------------------------------------------------- */
    function score() { var s = 0; for (var i = 0; i < N; i++) if (isRight(i)) s++; return s; }
    function renderResults(animate) {
      var s = score();
      $('#res-score-text').textContent = t('ch.scoreText', { s: s, n: N });
      $('#res-title').textContent = t(s === N ? 'ch.h5' : s >= 3 ? 'ch.h34' : 'ch.h02');
      $('#res-line').textContent = t(s === N ? 'ch.s5' : s >= 3 ? 'ch.s34' : 'ch.s02');
      $$('.res-segs span', results).forEach(function (sp, i) { sp.classList.toggle('is-right', isRight(i)); });
      var ol = $('#res-list');
      ol.innerHTML = '';
      Q.forEach(function (q, i) {
        var ok = isRight(i), li = document.createElement('li');
        li.className = 'res-row' + (ok ? ' is-right' : ' is-wrong') + (animate ? '' : ' is-in');
        li.innerHTML = '<span class="res-row-num" aria-hidden="true">' + (i + 1) + '</span><div class="res-row-body"><p class="visually-hidden"></p><p class="res-your"></p><p class="res-correct"></p><p class="res-ex"></p></div><span class="res-badge" aria-hidden="true">' + (ok ? '✓' : '✕') + '</span>';
        var body = $('.res-row-body', li), correct = Q[i].opts.filter(function (o) { return o.ok; })[0];
        body.children[0].textContent = t('ch.qof', { n: i + 1, t: N }) + ': ' + t(ok ? 'ch.ok' : 'ch.no') + '.';
        body.children[1].textContent = t('ch.your', { a: label(optOf(i, answers[i])) });
        if (ok) body.removeChild(body.children[2]); else body.children[2].textContent = t('ch.right', { a: label(correct) });
        $('.res-ex', li).textContent = t(q.ex);
        ol.appendChild(li);
        if (animate) setTimeout(function () { li.classList.add('is-in'); }, 300 + i * 120);
      });
      return s;
    }
    function showResults() {
      finished = true;
      var anim = !reduced();
      var s = renderResults(anim);
      root.hidden = true;
      results.hidden = false;
      results.classList.remove('is-filled');
      results.classList.toggle('is-anim', anim);
      var num = $('.res-num', results);
      cancelAnimationFrame(countRaf);
      if (anim) {
        num.textContent = '0';
        var start = 0;
        var step = function (ts) {
          if (!start) start = ts;
          var p = Math.min(1, (ts - start) / 900);
          num.textContent = String(Math.round(s * (1 - Math.pow(1 - p, 3))));
          if (p < 1) countRaf = requestAnimationFrame(step);
        };
        countRaf = requestAnimationFrame(step);
        void results.offsetWidth;
        requestAnimationFrame(function () { results.classList.add('is-filled'); });
      } else { num.textContent = String(s); results.classList.add('is-filled'); }
      $('#res-score').focus();
      $('#res-live').textContent = t('ch.done', { s: s, n: N });
    }

    function reset() {
      Q.forEach(function (q, i) { order[i] = shuffle(q.opts); answers[i] = null; });
      finished = false;
    }
    $('#res-retry').addEventListener('click', function () {
      cancelAnimationFrame(countRaf);
      reset();
      results.hidden = true;
      $('#res-live').textContent = '';
      root.hidden = false;
      cur = N - 1;
      render();
      go(0, -1);
    });

    onLang(function () { render(); if (finished) renderResults(false); });
    if (narrow.addEventListener) narrow.addEventListener('change', renderFig);
    reset();
    render();
  })();

  /* 11. Ask AdamBot chat ------------------------------------------------------
     Scripted answers only: no network, no AI call. History is stored as keys
     so the whole conversation re-renders when the language changes.        */
  (function initRobi() {
    var log = $('#chat-log');
    if (!log) return;
    var chipsBox = $('#chat-chips'), resetBtn = $('#chat-reset'), form = $('#chat-form'), input = $('#chat-input');
    var TOPICS = ['wall', 'two', 'noise', 'maths', 'avoid', 'gauss', 'loc', 'kalman', 'lang', 'challenge'];
    /* Typed questions are matched to a prepared answer by keyword (EN and BM); order matters */
    var KEYWORDS = [
      ['kalman', /kalman/],
      ['lang', /bahasa|malay|melayu|english|inggeris/],
      ['challenge', /quiz|kuiz|challenge|cabaran|test me|uji saya/],
      ['avoid', /avoid|elak|collision|langgar|obstacle|halangan|parking|letak kereta|delivery|penghantaran|detect, measure|react|bertindak/],
      ['gauss', /gauss|bell|loceng|normal distribution|taburan normal/],
      ['loc', /locali|where am i|penyetempatan|di mana|position|kedudukan|odometr|pose|bayes|markov|red door|pintu merah|rover/],
      ['noise', /noise|hingar|error|ralat|sigma|σ|uncertain|ketidakpastian|\bbias|pincang|\bgps\b/],
      ['two', /two sensor|dua penderia|combine|gabung|fusion|fuse|both sensors/],
      ['maths', /math|formula|equation|persamaan|matematik|calculat|kira/],
      ['wall', /wall|dinding|distance|jarak|echo|gema|ultrason|how close|how far|berapa dekat|berapa jauh/]
    ];
    var history = [], busy = false, typingEl = null, timer = 0;
    function qKey(id) { return id === 'lang' ? (lang === 'en' ? 'rb.q.toBM' : 'rb.q.toEN') : 'rb.q.' + id; }
    function aKey(id) { return id === 'lang' ? (lang === 'en' ? 'rb.a.toBM' : 'rb.a.toEN') : 'rb.a.' + id; }
    function match(text) {
      var s = text.toLowerCase();
      for (var i = 0; i < KEYWORDS.length; i++) if (KEYWORDS[i][1].test(s)) return KEYWORDS[i][0];
      return null;
    }
    function renderChips() {
      chipsBox.innerHTML = '';
      TOPICS.forEach(function (id) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip' + (id === 'challenge' ? ' chip--go' : ''); b.textContent = t(qKey(id)); b.disabled = busy;
        b.addEventListener('click', function () { ask(id); });
        chipsBox.appendChild(b);
      });
    }
    function bubble(who, html) {
      var div = document.createElement('div');
      div.className = 'bubble bubble--' + who;
      div.innerHTML = (who === 'robi' ? '<span class="bubble-avatar" aria-hidden="true"></span>' : '') + '<span class="visually-hidden"></span><p></p>';
      $('.visually-hidden', div).textContent = t(who === 'user' ? 'rb.you' : 'rb.robi') + ': ';
      div.lastChild.innerHTML = html;
      return div;
    }
    function userText(h) { return h.lit != null ? h.lit : t(h.q); }
    function renderLog() {
      log.innerHTML = '';
      log.appendChild(bubble('robi', t('rb.greet')));
      history.forEach(function (h) {
        log.appendChild(bubble('user', escapeHtml(userText(h))));
        if (h.a) log.appendChild(bubble('robi', t(h.a)));
      });
      if (typingEl) log.appendChild(typingEl);
    }
    function escapeHtml(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    /* id: topic or null (unknown); literal: the typed text, if any */
    function ask(id, literal) {
      if (busy) return;
      var entry = literal != null ? { lit: literal, a: null } : { q: qKey(id), a: null };
      var a = id ? aKey(id) : 'rb.a.unknown';
      history.push(entry);
      busy = true;
      typingEl = document.createElement('div');
      typingEl.className = 'bubble bubble--robi';
      typingEl.innerHTML = '<span class="bubble-avatar" aria-hidden="true"></span><span class="typing" aria-hidden="true"><i></i><i></i><i></i></span><span class="visually-hidden"></span>';
      typingEl.lastChild.textContent = t('rb.typing');
      /* append only, so the live region announces just the new bubbles */
      log.appendChild(bubble('user', escapeHtml(userText(entry))));
      log.appendChild(typingEl);
      renderChips();
      timer = setTimeout(function () {
        if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
        typingEl = null; busy = false;
        entry.a = a;
        if (id === 'lang') setLang(lang === 'en' ? 'bm' : 'en'); /* full re-render in the new language */
        else { log.appendChild(bubble('robi', t(a))); renderChips(); }
        var last = log.lastElementChild; if (last && last.scrollIntoView && !reduced()) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, reduced() ? 250 : 850);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text || busy) return;
      input.value = '';
      ask(match(text), text);
    });
    resetBtn.addEventListener('click', function () { clearTimeout(timer); history = []; busy = false; typingEl = null; input.value = ''; renderLog(); renderChips(); });
    onLang(function () { renderLog(); renderChips(); });
    renderLog(); renderChips();
  })();

  /* Apply the saved language last so every section has registered */
  applyLang();
})();
