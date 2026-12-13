# Prompts

The assignment allows any AI tooling and asks for the prompts used. These tools were used:

- **Claude Code** for the backend, the frontend, the tests, CI, the Docker setup and the documentation.
- **ChatGPT** for the design concept, the illustrations and the two design briefs that were handed to Claude Code.
- **ChatGPT with Codex and image generation** for later design and audio passes, while Claude Code's usage limit was reached.

The prompts were written in Turkish. They are translated and condensed here; the two design briefs are quoted as written. Short replies such as "yes, push" or "open the PR" are left out.

## Claude Code

### 1. Kick-off and planning

- Pasted the full assignment and asked to work in a systematic way: meet every requirement, including the optional ones. The design must not look AI-generated. The first idea was a wooden calculator with an interactive, cartoon-like nature scene and sound effects. Asked for a plan before any code.
- After seeing early concepts: wanted something more realistic, with the scenery as the page background rather than on the calculator itself. Asked Claude to look at the design-related repositories the user had starred on GitHub for ideas.
- Changed the order: build the whole backend first and decide on the design last. The plan document must be in English, with no unnecessary content. The user must be the only contributor in the repository, and the work should be professional.

### 2. Backend

- Asked how the REST API and the file layout would look before any code was written.
- Architecture rules: a layered, widely understood structure; every file does one thing; clear names; clean code, SOLID and sound software-engineering practice; unit tests, as the assignment requires. Keep checking the work against the assignment's requirements.
- Asked to propose before writing code, and to work on feature branches instead of `main`, then push and open pull requests.

### 3. Frontend

- After the backend was merged: asked whether to settle the design now or build the skeleton first. The file layout matters a lot: separate components, common best practices, one job per file, everything aligned with the requirements.
- Asked whether the visuals could be replaced completely later, and asked Claude to write a prompt to give ChatGPT for design concepts. Claude's prompt asked for three distinct concepts with palettes, typography, layout, key and display states, motion, and accessibility rules (no purple gradients, no glassmorphism, no clone of a phone calculator, WCAG AA). ChatGPT's concept A was chosen.

### 4. Design passes

Two briefs written with ChatGPT were given to Claude Code, together with the generated images in `design/calculator-design-assets/`.

Design pass 1:

> This is a visual design pass on the existing calculator. Limit changes to styles, responsive layout, decorative SVG, and presentation-only animation. Preserve the calculator's existing components and behavior, arithmetic, state handling, keyboard behavior, precision, error handling, and API integration. Use "Calculator" as the visible title on both desktop and mobile.
>
> Use calculator-design-reference.png as the main design reference. Match its retro fantasy paperback look: cobalt sky, engraved clouds, scarlet poppies, a winding path, and a medieval stone gate. On desktop, place the valley on the left and the calculator on the right. On mobile, use a shallow crop of the landscape above a full-width calculator.
>
> Style the existing calculator as a carved limestone tablet with an arched top, engraved leaf trim, and a dark indigo display. Keep cream number keys, indigo operator keys, and deep vermilion AC and equals keys. Give the keys a crisp pressed state and a clearly visible keyboard focus ring. Keep the existing expression, result, and error areas distinct and legible, including long results and narrow mobile screens.
>
> Place a faceted green SVG crystal inside the right edge of the display, with space reserved for it beside the digits. When an existing calculation succeeds, briefly lighten two of its facets. Keep the palette flat and the print grain concentrated in the landscape and outer stone trim.
>
> Use landscape-day.png and landscape-night.png for the two scenes. Animate mage-walk-01.png through mage-walk-04.png in order as the mage follows the existing path. Anchor the sprite at its feet, gradually shrink it toward the castle, and let it disappear into the arch shadow. Add a couple of slow, engraved SVG cloud wisps in the open sky and a few foreground grass and poppy clusters that sway gently from their roots. Keep the main illustration fixed and all scenery motion clear of the calculator controls.
>
> Default to Auto theme using the device's local time: Day from 06:00 to 18:59 and Night from 19:00 to 05:59. Allow manual Day and Night selection. Preserve the mage's position when the theme changes. Use one Pause motion control for the mage, clouds, and plants, and start with a still scene when prefers-reduced-motion is enabled.
>
> Check the revised design on desktop and narrow mobile, then verify that the existing calculator still behaves as before.

Design pass 2:

> Make a visual and audio refinement pass on the existing Calculator. Keep the current calculator logic, API integration, and keypad behavior intact.
>
> Replace the day and night backgrounds with landscape-day-clear.png and landscape-night-clear.png. Replace the current code-drawn clouds with the supplied transparent cloud-wide.png and cloud-wisp.png. Place them in the sky layer behind the calculator and header. Let them drift slowly at different speeds, with enough offset that their loops do not reset visibly. Use the cream artwork in Day mode and a subdued blue-gray tint in Night mode while preserving the engraved linework. Keep the existing mage route aligned with the landscape.
>
> Remove the code-drawn flower and grass overlays and their sway animations. Keep the printed poppies and grass in the landscape artwork. Pause Motion should freeze both cloud drift and the mage in place, and prefers-reduced-motion should start the scene still.
>
> Replace the large floating green crystal and its sparkle with a small faceted green stone inset into the display frame. Keep it still at rest. When the existing calculation flow returns a successful result, brighten just one facet for about 180 ms, then return it to normal. Keep the full result area available to the digits. Under reduced motion, use a static result accent.
>
> Use stone-key-tap.wav as a quiet, dry tap for intentional keypad presses. Play it at low volume after a user interaction and provide an accessible Sound on/off control. Keep sound independent of Pause Motion. Verify that rapid typing stays responsive and that neither theme changes nor automatic scene movement play the tap.

### 5. Delivery

- Asked Claude to review and test the ChatGPT-assisted additions, then finish the Dockerfile, README, PROMPTS.md and coverage report. The time spent beyond the suggested 2–4 hours is explained in the README.
- Checked whether every requirement in the assignment was covered before submitting.

## ChatGPT and Codex

These prompts were translated from Turkish and lightly edited for clarity.

1. **Scene and audio refinement.** "Continue from where Claude left off. Use the supplied clear-sky backgrounds and transparent cloud artwork. Remove the animated vegetation overlays, preserve the mage's route, and respect Pause Motion and reduced-motion preferences. Add a quiet, optional keypad sound while preserving the calculation logic, API integration, and keypad behavior."
2. **Animated rosette.** "Remove the green stone from the display. Generate a small brass rosette for the center of the carved flower above the calculator. Let it rotate slowly, then briefly grow, glow, and spin faster when `=` returns a successful result."
3. **Day and night styling.** "Give the calculator different colors for day and night. Make the keys look like carved stone so they match the tablet frame, while keeping the labels easy to read."
4. **Background music.** "Find music with a clear reuse license. Use The Old Tower Inn during the day and Forest Whisper Theme at night. Loop both at low volume and give music and keypad sounds independent controls."
5. **Audio menu.** "Put both sound controls in a compact dropdown. Show the current track and the keypad effect, keep the labels short, and animate the menu smoothly downward."
6. **Cloud speed and keypad sound.** "Make the clouds drift faster at different speeds. Replace the keypad click with a short, deeper sound like a block being tapped."
7. **Backspace behavior.** "After `12 +`, Backspace should remove `+` and let me edit `12`. After `12 + 3`, the first Backspace should remove `3`, and the next should remove `+`. Apply the same behavior to the onscreen delete key."

Claude Code then reviewed and tested these changes before they were committed.
