# Investigation

Read only the matching local [pstack](https://github.com/cursor/plugins/tree/65f7ce609b20660d4aee5dd5bd748df433459a0c/pstack) file below. Skip solved questions. The project owns repair limits and verification.

- **Unclear outcome or prompt refinement** — [sharpen](../../pstack/skills/sharpen/SKILL.md). Check the user workflow and requirements. Refine internally unless asked for a rewritten prompt. Ask only about unresolved product decisions.
- **Unexplained bug** — [fix root causes](../../pstack/skills/principle-fix-root-causes/SKILL.md). Reproduce and retest the same case.
- **Two fixes sharing a premise failed the same check** — [attack the premise](../../pstack/skills/principle-attack-the-premise/SKILL.md) before another attempt.
- **Uncertain downstream impact** — [blast radius](../../pstack/skills/blast-radius/SKILL.md). Use existing checks where possible.
- **Slowness** — Isolate the slow step first. Load [benchmark checklist](../../pstack/skills/benchmark-checklist/SKILL.md) only when measuring or evaluating a performance claim.
- **Recurring mistake** — [encode lessons in structure](../../pstack/skills/principle-encode-lessons-in-structure/SKILL.md). Reuse the required regression test where sufficient.
