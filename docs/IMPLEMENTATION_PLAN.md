# Kewell Building Design — implementation direction

## Objective

Create a memorable, sales-focused website Jordan can send directly to prospective clients. The experience must explain what he does quickly, then earn attention through an interactive building that assembles from site lines to a resolved form.

## Direction

- Brand name: **Kewell Building Design**
- Public mark: **KEWELL** with “Building Design” as the descriptor
- Core message: **Start with the idea. Leave with the plan.**
- Visual language: warm drawing paper, graphite, cobalt drawing ink and a single construction-orange annotation colour
- Motion: short mechanical logo assembly, then a modular 3D house that resolves as the visitor scrolls
- Conversion: project-type selector feeds a concise three-step Netlify inquiry form

## Technical approach

- Vite, React and strict TypeScript
- React Three Fiber / Three.js for the modular study
- GSAP ScrollTrigger for scroll-linked progress
- Semantic HTML copy remains readable without the canvas
- Reduced-motion, keyboard, focus, touch and WebGL fallback treatment
- Netlify Forms and Git-connected production deploy

## Quality gates

- TypeScript production build
- Desktop, tablet and mobile rendered QA
- Keyboard and reduced-motion review
- Form state and submission-path review
- Specialist design, frontend and accessibility critiques
