# Sweet U Candles: FBLA 2027 presentation

An animated presentation that runs in a browser, offline. It has 12 slides and 44 designed states; one click moves from each state to the next.

**Just want to present?** You need only the `dist` folder. Open it and double-click `Start Presentation`. Nothing has to be installed.

## Present offline

1. Copy the whole `dist` folder to the competition laptop. A USB drive works too.
2. Double-click `Start Presentation`. It opens full screen in Chrome, or in Edge if Chrome is missing.
3. If that is blocked, double-click `index.html` and press **F**. This is also the way to start on a Mac.
4. Press **R** once before the judges arrive to be sure you are at the beginning.

If the browser closes or reloads during the presentation, open `index.html` again. A reload resumes where you were; to jump back after reopening, press **G** and pick the slide.

### Keys

| Key | What it does |
| --- | --- |
| Right, Page Down, Space | Next |
| Left, Page Up | Back |
| F, or F5 | Full screen (F5 is the start button on most clickers) |
| P | Pause or play the recording |
| V | Replay the recording |
| R, or Home | Restart from the beginning |
| End | Last state |
| G | Overview of every slide and state; click one to jump |
| T | Rehearsal mode |
| C | Pause the rehearsal clock |
| Esc | Close the overview or leave full screen |

To close the presentation, press **Alt+F4** on Windows or **Cmd+Q** on a Mac.

What to expect while presenting:

- **Pressing Next early** finishes the current animation quickly and then moves on. During the big slide-to-slide transitions it only finishes the animation, so press again.
- **Pressing Next while a recording plays** jumps to the end of the recording. Press again to go on.
- **Pressing Back** plays the last animation in reverse.
- **Slides 4 to 6** contain a few steps that play by themselves. Rehearse these with the clicker.

## Rehearsal mode

Press **T**. A bar appears under the slide with the current slide and state, the next cue, the elapsed time against the target, and the time spent on this slide. The clock keeps running when the bar is hidden. **C** pauses it and **R** restarts both the slides and the clock.

The bar is for practice. **Turn it off with T before presenting.**

Target times per slide are in `src/config/timing.ts`.

## Replace the recordings

Name the files as follows and record at 1920 x 1080, saved as MP4 (H.264):

- `customer.mp4`: slide 5
- `business.mp4`: slide 6. It must **open on the new order**, because the order visibly travels there from slide 5.

Put them in `assets/videos`, then build (see below). On the competition laptop you can also put them straight into `dist/assets/videos`; no build is needed, but keep the same files in `assets/videos` or the next build may replace them.

Recordings play without sound, because the team narrates, and stop on their last frame. Until a file exists, the slide shows the approved placeholder.

GitHub refuses files over 100 MB. Keep each recording below that, or share it another way.

## Change the presentation

You need [Node.js](https://nodejs.org) 20 or newer. In a terminal, in this folder:

```
npm install       once, after downloading the project
npm run dev       work on it at http://localhost:5173; it reloads when you save
npm run build     update the dist folder
npm run preflight list what is still to be confirmed before competing
npm test          compare every state with the approved design and test all animations and keys
```

`npm test` needs Chrome or Edge, and takes about a minute. `ffmpeg` is also needed for the recording tests.

**Always build after a change, and commit `dist` with it.** The `dist` folder is part of the repository so that anyone can download and present without building.

| To change | Edit |
| --- | --- |
| Animation speed | `src/config/motion.ts`: `scale` for everything, `cues` for one step |
| Text on a slide | `src/slides/slide-01` to `slide-12`, `elements.html` |
| Validation results on slides 9 and 10 | `src/config/evidence.ts` |
| Recording files | `src/config/media.ts` |
| Colors and fonts | `src/styles/theme.css` |
| How a transition moves | `src/presentation/transitions` |

**Speed without building:** edit `presentation.config.js` inside `dist`. It has examples. Make the same change in `public/presentation.config.js`, or the next build may replace yours.

**Editing slide text:** an element that looks different in some states appears once per look, and `data-in` lists the states each one belongs to. Change the text in all of them. The code lines on slide 8 are the main example, because each has a highlighted and a plain version. After a deliberate change, `npm run test:fidelity` will report that the slide no longer matches the approved design; check that only the intended slide is listed.

**Reduced motion:** the animations play even if the laptop asks for reduced motion, so that a system setting cannot change the presentation on the day. To follow that setting instead, change `reducedMotion` in `src/config/motion.ts` to `'respect'`.

## Confirm before competing

The slides make claims that only the team can verify. Once each is checked, set it to `confirmed: true` in `src/config/evidence.ts`. `npm run preflight` lists what is left.

- [ ] **Validation results (slides 9 and 10).** The slides say the invalid email was *Rejected*, insufficient inventory was *Rejected*, and the valid order was *Accepted*. Run the three tests in the real application and correct the text if a result differs.
- [ ] **Customer feedback (slide 11).** It came from real participants, and each comment led to the change shown.
- [ ] **Owner consultation (slides 3 and 11).** It took place as described.
- [ ] **AI credits.** AI use and AI-generated images are credited wherever the rules require it.
- [ ] **Recordings.** Both are final, and the business one opens on the new order.
- [ ] **A full run on the competition laptop**, with its clicker and display, Wi-Fi off.

## What is where

- `dist`: the finished presentation
- `src`, `public`, `assets`: what it is built from
- `design-reference/SweetU_Handoff`: the approved design, unchanged
- `scripts`, `qa`: build and test tools

The original ZIP files and the full-size PNG export are not in the repository. Nothing here needs them.
