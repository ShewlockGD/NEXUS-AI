# NEXUS AI — Product plan

## Product principle

NEXUS AI is a private, user-directed council of specialist AI agents. Each selected specialist first reasons independently, then can challenge or refine other contributions. The user remains the final decision-maker.

## Specialist roster

1. **El Crítico** — identifies flaws, risks, contradictions, and assumptions.
2. **El Expansor** — develops alternatives and expands possibilities.
3. **El Investigador** — verifies claims and reports source quality.
4. **El Estratega** — prioritizes work and maps dependencies.
5. **El Ingeniero** — handles technical architecture and implementation.
6. **El Diseñador** — evaluates usability and visual experience.
7. **El Tester** — proposes test cases and failure scenarios.
8. **El Juez** — weighs arguments and prepares a recommendation.

## Session lifecycle

1. User provides an idea, goal, constraints, and optional files.
2. User manually chooses participating specialists.
3. Each specialist produces an independent analysis.
4. Specialists review relevant contributions and raise evidence-based objections.
5. Specialists refine proposals and identify unresolved disagreements.
6. El Juez prepares a structured report.
7. User approves, rejects, or edits the proposed next steps.

## Debate modes

- **Structured:** bounded rounds with explicit stages and a final report.
- **Free:** specialists may respond to specific earlier messages while the session remains under user control.

## Non-negotiable rules

- Criticism should explain the issue and suggest a constructive alternative.
- Distinguish verified facts, assumptions, and opinions.
- Never invent sources, tool results, or completed tests.
- No repository or project files are changed without explicit user approval.
- The user can pause, intervene, add or remove participants, or end a session.
- The user has final authority; the Judge advises but does not execute decisions.

## Planned areas

- Home dashboard
- Specialist directory and model assignment
- Council rooms and debate timeline
- Project vault and attachments
- Provider/model settings
- Session history and searchable reports
- Approval and execution workflow

## Implementation phases

1. App foundation and navigation.
2. Specialist directory and local session composer.
3. Supabase authentication and private data model.
4. Secure provider gateway and model adapters.
5. Orchestrated multi-agent sessions.
6. Project files, history, reports, and approvals.
7. Android testing, accessibility, and Play Store preparation.

## Truthfulness in the UI

A specialist is not considered connected merely because it appears in the roster. The app must show whether a model is configured, reachable, and available. Demo interactions must be labeled as such until real backend execution exists.
