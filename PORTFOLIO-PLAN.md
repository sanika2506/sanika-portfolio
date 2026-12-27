# Sanika Shinde’s engineering portfolio

## What a recruiter should learn

Within one screen, a visitor should know Sanika is an IT engineering student in Pune pursuing software engineering and AI/ML opportunities. A recruiter can go directly to selected work or contact Sanika. A technical interviewer can reproduce a routing decision, examine model errors and follow links to implementation code and tests.

## Visitor journey

| Step | Design and interaction | Check |
| --- | --- | --- |
| Opening | Type the launch command, reveal the eyes through a horizontal slit, then fade into a warm portrait scene over 2.45 seconds. | Skip intro and Escape bypass the sequence. Direct links to sections bypass it too. |
| Introduction | A jointed canvas walk leads into a close-up wave. The bubble types “Hi, I'm Sanika! Welcome to my portfolio.” A tailored black suit and white shirt carry through every pose. | The name, face, waving hand and links stay visible at phone and desktop widths. Replay intro restarts the scene. |
| About | Zoom out to the chair, then follow a dotted curve through the sky. Explain why Sanika studies software decisions and model failures. Include her education at PCCOE and IIT Madras and her student chapter role. | Keep current study separate from completed qualifications. Confirm any future changes with Sanika. |
| Skills | Dive across the page as the clouds move. Sanika points to expandable examples from programming, AI/ML, frontend work and testing. | Each button updates its expanded state and can be operated with a keyboard. |
| Projects | Reach across the curve and settle into the laptop pose. Sanika looks up when visitors interact with a project. Give each project a technical question, an experiment and a link to the relevant source. | Visitors can switch projects without reloading or signing in to a service. |
| Contact | Offer LinkedIn, GitHub and LeetCode on the dark footer. Turn in midair and land between two rows of illustrated faces. They part on scroll and respond to the pointer. | All three profiles and Back to top work as normal links. The original photo stays outside the build. |

## Evidence behind the projects

- **ResQMesh** uses the [routing strategy](https://github.com/sanika2506/ResQMesh/blob/main/src/main/java/com/resqmesh/routing/ShortestPathStrategy.java#L69-L111) and [test scenarios](https://github.com/sanika2506/ResQMesh/blob/main/src/test/java/com/resqmesh/routing/ShortestPathStrategyTest.java#L106-L134). The portfolio replays three outcomes. Sending a critical message removes the student phone as an eligible relay. Connecting the security station restores the route.
- **RoadCast** uses the [training script](https://github.com/sanika2506/RoadCast/blob/main/VSEC_DS%20PROJECT/app/models/train_evaluate.py) and [saved evaluation](https://github.com/sanika2506/RoadCast/blob/main/VSEC_DS%20PROJECT/reports/model/evaluation_report.json). Show both the 4.26% reduction in mean absolute error and the 296 severe observations assigned a lower tier. Keep these figures tied to the saved test set.
- **VastraIQ** links to the [packing implementation](https://github.com/sanika2506/VastraIQ/blob/main/backend/packing.py#L93-L176) and [tests](https://github.com/sanika2506/VastraIQ/blob/main/backend/test_packing.py). The 6 × 4 sheet illustrates the effect of allowing a 90° rotation. The example is a small diagram with no measured performance claim.

## Implementation and maintenance

1. Run `npm ci` on a fresh checkout and `npm run dev` for the local preview. Edit the profile, navigation and education in `src/App.jsx`. Project descriptions and source links live in `src/Projects.jsx`. Metric and routing data live in `src/project-states.js`.
2. Use the [artwork notes](./character-art.md) when regenerating any of the six local WebP assets. Keep the three character sheets in two columns by two rows and the crowd in six columns by two rows. Align the raised wrist with the two clip paths in `src/style.css`.
3. Keep the site's React components and Framer Motion transitions usable without animation. The system preference takes priority. Manual pause is available in the footer. Lenis handles desktop wheel input. Phones keep native touch scrolling. GSAP draws the packet only while the routing panel is visible and motion is enabled.
4. Run `npm test` for the path, routing and evaluation checks and `npm run build` for the static site. Review `npm run preview` at narrow phone, tablet and desktop sizes. Check the walk, hand, speech bubble, menu, keyboard focus, active section, project controls, motion pause and contact links.
5. Before publishing, confirm public profile visibility and review the latest repository links. Add a downloadable résumé or a public email only after Sanika supplies one for that purpose. The production output is in `dist/`.

## Motion references

The sequence draws on the supplied [introduction](https://www.instagram.com/reel/Df96JztPlMh/), [character actions](https://www.instagram.com/reel/Dgz1yEShmuY/), [loader](https://www.instagram.com/reel/DhIgNoQhU0F/) and [footer](https://www.instagram.com/reel/Df4qnFfhV6n/). The site uses new artwork based on Sanika's photograph.
