# Where is AdamBot?

**How robots sense the world and know where they are, told three ways.**

An offline engagement platform for **CSC4702 / CCS4702 Robotic System Development**, Universiti Putra Malaysia, Semester 1 2026/2027, **Group 2**.
Deliverable 2 of the group project *Community Engagement through Robotics Education*.

Plain HTML, CSS and JavaScript: no framework, no build step, no internet connection needed.

---

## Quick start

1. Unzip the folder.
2. Double-click **`index.html`**.

It opens straight from the folder (`file://`) in Chrome, Edge or Firefox, with or without internet. Use the **EN / BM** switch in the header to change the language.

---

## Team

| Name | Matric no. |
| --- | --- |
| Ahmad Zhafir bin Razali | 222256 |
| Hazriq Haykal Norrol Farhan | 222309 |
| Fathul Islam bin Ariffin | 224756 |
| Luqman Naqiuddin bin Zulhaimi | 222498 |
| Danish Adam bin Idham | 222637 |
| Iman Aiman bin Mohyiddin | 223285 |

---

## Topic and storyline

**Topic:** Sensors, sensor fusion and localization.

**Guiding question:** *How does a robot sense the world and know where it is?*

One robot, **AdamBot**, carries the story across three chapters. Each chapter goes one level deeper, from intuition to applied reasoning to formal theory.

| | Video 1 · Junior school (13–15) | Video 2 · High school / Pre-U | Video 3 · Undergraduate & professional |
| --- | --- | --- | --- |
| Chapter | Seeing with sound | Measuring distance | Finding the way |
| Big idea | A short echo means something is close | Time of flight: d = (v × t) / 2 | Gaussian beliefs, sensor fusion, Kalman filter |
| Maths | None, just near and far | One formula, built step by step | Fusion equations and the Kalman gain |
| Length | 3:35 | 3:55 | 5:08 |
| Lab | Junior lab: drag the obstacle | High school lab: echo calculator | Undergraduate lab: fusion + 1-D Kalman |

---

## Site map

| Page | File | What is on it |
| --- | --- | --- |
| Home | `index.html` | Title, topic overview, three-level slideshow, objectives, team |
| Watch | `gallery.html` | The three videos, each with its target audience |
| Video pages | `video1.html`, `video2.html`, `video3.html` | Video, summary, AdamBot's story tracker, what you will learn, key idea, “Words to know” glossary |
| Labs | `lab.html` | Three interactive simulations, each with an explanation underneath |
| Quiz | `challenges.html` | Five questions with explanations and a score at the end |
| Ask AdamBot | `robot.html` | A scripted robot chat with suggested and typed questions |
| Reflection | `reflection.html` | Outreach intent, how we adapted for each audience, lessons, challenges, acknowledgments and references |

### The labs

- **Junior lab**: drag an obstacle and watch AdamBot decide to go, slow down or stop based on the echo delay.
- **High school lab**: set the round-trip time and see the distance worked out with d = (v × t) / 2.
- **Undergraduate lab**, with two modes:
  - *Two-sensor fusion*: set the mean and variance of odometry and LiDAR and watch the fused Gaussian, always narrower than either sensor.
  - *1-D Kalman filter*: set the start estimate, distance driven, motion noise, sensor reading and sensor noise, and watch one full predict → update cycle with the Kalman gain K.

---

## How this meets the brief

| Brief requirement | Where |
| --- | --- |
| One topic, three audiences, simple to complex | Videos 1–3 and the three labs |
| Home: title, team, course, objectives, overview | `index.html` |
| Video gallery with audience descriptions | `gallery.html` |
| Videos stored locally | `assets/video1.mp4`, `assets/video2.mp4`, `assets/video3.mp4` |
| Interactive JavaScript demo with explanations | `lab.html` |
| Reflection: outreach intent, adaptation, acknowledgments, references | `reflection.html` |
| Storyline and visual continuity | AdamBot appears at every level; the story runs as Chapters 1–3 |
| Works offline in a browser | No internet needed; fonts are bundled |

**Enrichment ideas included**

1. **Mini challenges**: the five-question quiz (`challenges.html`).
2. **Language accessibility**: full English / Bahasa Melayu toggle on every page, plus a glossary on each video page.
3. **Simulated interactive segment**: the Ask AdamBot chat (`robot.html`).

---

## Folder structure

```
GroupProject/
├── index.html            Home
├── gallery.html          Video gallery
├── video1.html           Video 1 · junior school
├── video2.html           Video 2 · high school / pre-U
├── video3.html           Video 3 · undergraduate
├── lab.html              Interactive labs
├── challenges.html       Quiz
├── robot.html            Ask AdamBot
├── reflection.html       Reflection and acknowledgments
├── style.css             The only stylesheet
├── script.js             The only script (all text, simulations, quiz, chat)
├── README.md
└── assets/
    ├── video1.mp4
    ├── video2.mp4
    ├── video3.mp4
    └── fonts/            Source Serif 4, Inter, JetBrains Mono (+ licences)
```

---

## Editing the site

- **All visible text** lives in the `STRINGS` object near the top of `script.js`, in two sets: `en` and `bm`. Change a line there and it updates on every page. The English text in the HTML files is only a fallback for when JavaScript is off.
- **Team names**: `index.html`, in the block marked `TEAM MEMBERS`.
- **Videos**: replace the files in `assets/` and keep the same names. Use MP4 (H.264 video, AAC audio). The pages pick up the real length automatically. If a file is missing, the poster says “Add assets/videoN.mp4 to play”.
- **References**: `reflection.html`, in the block marked `REFERENCES`.

---

## Accessibility

- Works fully with the keyboard, with visible focus rings, a skip link and proper page landmarks.
- Animations respect the system's *reduce motion* setting; the simulations still work with a still frame.
- The language choice is remembered between visits.
- Each chart has a text description for screen readers that updates as values change.

---

## References

- Murphy, R. R. (2019). *Introduction to AI robotics* (2nd ed.). MIT Press.
- Siegwart, R., Nourbakhsh, I. R., & Scaramuzza, D. (2011). *Introduction to autonomous mobile robots* (2nd ed.). MIT Press.
- Thrun, S., Burgard, W., & Fox, D. (2005). *Probabilistic robotics*. MIT Press.
- Welch, G., & Bishop, G. (2006). *An introduction to the Kalman filter* (Technical Report TR 95-041). University of North Carolina at Chapel Hill.

Fonts are used under the SIL Open Font License; see the licence files in `assets/fonts/`.
