# Horizon 2032 — Initial Landscape Research Brief

**Prepared:** 2026-12-09 · **Status:** Internal research; not for publication
**Initiative:** Horizon 2032, a research and development initiative of Martinie Enterprises, Inc.
**Purpose:** A continually expanding, independently verifiable body of research. This brief preserves the breadth of the initial investigation before narrowing into individual threads.

## How to read this brief

- **Evidence labels:** [EMP] empirical/peer-reviewed/RCT · [SURVEY] self-reported survey · [FORECAST] projection · [COMMERCIAL] vendor/consultancy claim · [OPINION] argument/review · [SPEC] speculative.
- **Access labels:** *Primary examined* = original source read directly (via web index, 2026-12-09). *Secondary* = accessed through reporting/summaries; verify the primary before external citation.
- **Attribution discipline:** Sections headed "Researchers' conclusions" report the original authors. Sections headed "Muse's conclusions / proposed opportunities" are my own inferences and proposals, not the researchers'.
- **Cross-cutting considerations:** Environmental sustainability, economic sustainability, and accountability are treated throughout as lenses on every finding, not isolated categories. Each major finding notes implications under all three where relevant.

## The proposition under investigation — not accepted

My initial summary proposed that "organizational design, not model capability, is the binding constraint." Per instruction, this brief treats that as a **hypothesis to investigate**, with competing explanations kept live:

- **H1 (organizational design):** workflow redesign, leadership, data, and integration determine outcomes (McKinsey EBIT gap; RAND root causes).
- **H2 (capability jaggedness):** models are unreliable outside a shifting frontier, so failure is partly a capability/reliability problem (Dell'Acqua; hallucination benchmarks).
- **H3 (measurement artifact):** gains exist but are mis-measured — perception vs. reality gaps (METR), J-curve timing, EBIT attribution difficulty.
- **H4 (economic structure):** operating costs, vendor lock-in, and review labor shift costs rather than removing them (McKinsey cost constraint; workslop; review load).
- **H5 (skills/relevance for SMEs):** the constraint is skills, data readiness, and perceived applicability, not price or design alone (OECD).

Evidence below supports parts of each; none is established as *the* primary constraint across contexts.

---

## Finding 1 — Individual gains, flat enterprise profit impact

- **Source:** McKinsey, *The State of AI 2026*, 25 Aug 2026. https://www.mckinsey.com/no/our-insights/the-state-of-ai
- **Access:** Primary examined (index).
- **Methodology:** [SURVEY] n=1,719 respondents, 97 countries, fielded 4 May–8 Jun 2026; self-reported.
- **Findings:** 80% report individual productivity gains; 37% report any EBIT impact (unchanged from 2025); ~6% attribute ≥5% EBIT. Large firms scaling agents 27%→40%; smaller organizations flat at 22%. 32% skipped software purchases via agentic coding; ~20% say AI operating costs constrain use.
- **Limitations:** Self-report; EBIT attribution is respondent judgment; consultancy has commercial interest in transformation services.
- **Contradictory evidence:** Atlanta Fed executive survey (below) finds perceived gains exceed measured; Anthropic usage data show augmentation concentrated in coding/writing, not economy-wide transformation.
- **Implications for Horizon 2032:** Supports H1/H4. *Environmental:* operating-cost constraint hints at compute intensity but McKinsey does not report energy. *Economic:* build-vs-buy flipping changes SME vendor economics. *Accountability:* profit claims need independent measurement, not vendor surveys.
- **Unresolved:** Causal identification — do redesigned organizations actually outperform, controlling for selection?

## Finding 2 — Developers slower with AI, believing the opposite

- **Source:** Becker, Rush, Barnes & Rein (METR), arXiv:2507.09089, Jul 2025. https://arxiv.org/pdf/2507.09089
- **Access:** Primary examined.
- **Methodology:** [EMP RCT] 16 experienced open-source developers, 246 real tasks, Feb–Jun 2025, Cursor/Claude 3.5/3.7; randomized AI-allowed vs. not.
- **Findings:** AI-allowed tasks took 19% longer; developers estimated 20% faster. Feb 2026 follow-up (57 devs, 800+ tasks) leaned toward speedup but confidence intervals crossed zero and 30–50% withheld tasks to avoid the no-AI condition; METR calls it unreliable.
- **Limitations:** Small, elite sample; familiar codebases; fast-moving tools may date results.
- **Contradictory evidence:** DORA 2025 survey: 90% use AI, >80% believe productivity up — belief, not measurement (see Finding 5).
- **Implications:** Supports H3 strongly; challenges transformation narratives built on self-report. *Accountability:* Horizon pilots must pre-register objective measures. *Economic:* perceived speed can mask real cost. *Environmental:* slower completion with more compute is doubly wasteful.
- **Unresolved:** Does the effect persist with 2026 tools and less-experienced developers?

## Finding 3 — The jagged frontier

- **Source:** Dell'Acqua et al., *Organization Science* 37(2), Mar–Apr 2026. https://pubwww.hbs.edu/faculty/Pages/item.aspx?num=68729
- **Access:** Primary examined (publisher page).
- **Methodology:** [EMP RCT, peer-reviewed] 758 BCG consultants, GPT-4, tasks inside vs. outside capability frontier.
- **Findings:** Inside frontier: +12.2% tasks completed, 25.1% faster, higher quality. Outside: 19 percentage points less likely correct with AI.
- **Limitations:** One firm, one model generation, consulting tasks.
- **Implications:** Supports H2. *Accountability:* users cannot reliably tell which side of the frontier they are on — verification design is central. *Economic:* frontier-mapping is a sellable SME service. *Environmental:* wasted iterations outside the frontier burn compute.
- **Unresolved:** Frontier location by domain/task for current models; how fast it moves.

## Finding 4 — Headline failure rates are misquoted

- **Sources:** MIT Project NANDA preliminary report, Jul 2025 (52 interviews + 153 conference surveys) — critique: https://bardak.ai/posts/mit-95-percent-ai-pilots-fail · RAND RR-A2680-1, Apr 2024, Ryseff, De Bruhl & Newberry (65 practitioner interviews). https://www.rand.org/t/RRA2680-1
- **Access:** RAND primary examined; NANDA via secondary critique.
- **Findings:** "95% fail" conflates organizations/pilots/tools with shifting denominators; general-purpose tools implemented ~40% vs. custom ~5% to production. RAND's "80% fail" is "by some estimates," not RAND's measurement; RAND's actual root causes: misunderstood problem (84% cite leadership-driven), inadequate data, chasing latest tech, inadequate infrastructure, problem too hard.
- **Implications:** Horizon must not build on misquoted statistics — an accountability standard for our own publications. Direction (low P&L impact) aligns with McKinsey; magnitude does not.
- **Unresolved:** True base rate of AI project success by sector/size — no credible registry exists.

## Finding 5 — Developers becoming managers of agents; review becomes the bottleneck

- **Sources:** Google Cloud DORA 2025 (~5,000 tech professionals) — *secondary summaries only*; He et al., arXiv 2026, enterprise PR study (802 developers, 196k PRs, Jan 2024–Apr 2026). https://arxiv.org/html/2607.01904v3 · Thoughtworks "middle loop"/supervisory engineering (Vella, Univ. Auckland, 158 engineers) — secondary.
- **Findings:** DORA: 90% use AI, >80% believe productivity up, ~30% little/no trust; AI as "mirror and multiplier" — amplifies strong teams, magnifies weak processes; throughput up, stability down without testing/version control/feedback. He et al.: 2× PR target reached month 10; review load per reviewer doubled.
- **Implications:** Corroborates Horizon's developer-manager perspective, with a correction: managerial competence needed is specification, verification, and review capacity. *Accountability:* agents offer no accountability and rarely push back (ACM Queue 2026). *Economic:* review labor is a real, growing cost. *Environmental:* more generated code/PRs = more compute per unit of value unless review filters early.
- **Unresolved:** Sustainable review ratios; whether AI review closes the gap or compounds error.

## Finding 6 — Workslop and deskilling

- **Sources:** BetterUp Labs + Stanford Social Media Lab, *Harvard Business Review*, Sep 2025 [SURVEY n=1,150 US desk workers; commercial interest] — secondary. Bastani et al., *PNAS* 2025 [EMP]. Microsoft/CMU, Feb 2025 [SURVEY n=319].
- **Findings:** 40% received "workslop" in past month; ~2 hours to resolve; ~$186/employee/month modelled cost. Bastani: GPT-4 answer-giving tutor raised practice scores, lowered unaided exam performance vs. control; hint-tutor caused no harm. Higher AI confidence associated with less critical thinking.
- **Implications:** *Accountability/economic:* generation transfers cost to recipients; measure recipient cost, not producer speed. *Skill formation:* design AI as hint/coach, protect junior training tasks. *Environmental:* low-value generated content is pure footprint.
- **Unresolved:** Long-run skill effects; which design patterns preserve learning at scale.

## Finding 7 — SME barrier is skills and relevance, not mainly price

- **Sources:** OECD, *AI and Skills*, 2025. https://www.oecd.org/en/publications/ai-and-skills_f843b352-en/full-report.html · OECD D4SME Policy Highlights 2025 (Q4 2024, n=1,009 platform SMEs, 10 countries, non-representative). https://www.oecd.org/content/dam/oecd/en/networks/oecd-digital-for-smes-global-initiative/D4SME-2025-Policy-Highlights.pdf/_jcr_content/renditions/original./D4SME-2025-Policy-Highlights.pdf
- **Access:** Primary examined.
- **Findings:** >50% of SMEs not using GenAI cite skills; top reason "not suited/doesn't apply" 54–63%; cost only 6–16% in US data. <1% of workers need advanced AI skills; digital/data/managerial/human skills dominate. D4SME: GenAI use rising; security breaches ~32%.
- **Implications:** Directly relevant to Martinie Enterprises' founding philosophy: accessibility = relevance + skills + data readiness + legal clarity, not only price. Supports H5. *Economic sustainability:* SME offerings must include training and integration labor, the scarcest resource. *Accountability:* security breach rate demands governance proportionate to SME capacity.
- **Unresolved:** Representative SME data (platform samples are biased); sector-specific barriers.

## Finding 8 — Organizational intelligence independent of applications

- **Sources:** Kumar et al., arXiv:2503.07993, 11 Mar 2025 (LLM-powered activity-centric knowledge graph). https://arxiv.org/html/2503.07993v1 · Gartner (Jaffri), 22 May 2025, minimum viable ontologies [COMMERCIAL analyst]. https://www.gartner.com/doc/reprints?id=1-2LILTTN9&ct=250723&st=sb · Hemmer & Warzecha, ISWC 2025 (manufacturing KG+LLM; >2yr onboarding from trapped expertise). https://ceur-ws.org/Vol-4085/paper15.pdf
- **Findings:** Convergence on ontology/knowledge-graph/semantic layer as portable organizational asset vs. application silos. Prototypes work in bounded domains; enterprise-scale, permissioned, provenance-tracked organizational memory remains largely commercial claim.
- **Counterpoint:** Vendor ontology layers (Palantir, Databricks, Snowflake, Oracle, Neo4j) risk new lock-in — "kinder, gentler lock-in."
- **Implications:** Strong support for Horizon's perspective, with ownership as the key design question: SME-owned, exportable ontology/memory with exit rights. *Economic:* portability protects SMEs from platform rent. *Accountability:* provenance and permissions must be intrinsic. *Environmental:* reusable knowledge reduces repeated inference.
- **Unresolved:** Longitudinal, quantified deployments; maintenance cost of ontologies for SMEs.

## Finding 9 — Interoperability standards: MCP and A2A

- **Sources:** Model Context Protocol (Anthropic, 25 Nov 2024; donated Dec 2025 to Linux Foundation Agentic AI Foundation); A2A (Google, 9 Apr 2025). Survey: https://arxiv.org/pdf/2505.02279
- **Access:** Secondary/adoption reporting; vendor counts (>10,000 MCP servers, 97M monthly SDK downloads) are [COMMERCIAL] claims.
- **Findings:** An open interoperability stack is emerging; context engineering (Anthropic, Sep 2025) is superseding prompt engineering.
- **Implications:** Portable organizational intelligence should be MCP/A2A-native, not proprietary-plugin-native. *Economic independence:* standards reduce lock-in. *Accountability:* agent identity/delegation standards still immature.
- **Unresolved:** Governance of AAIF; security model for agent-to-agent delegation.

## Finding 10 — Environmental scale and rebound

- **Sources:** IEA, *Energy and AI*, Apr 2025 — *secondary summaries only; obtain primary before external use.* Luccioni, Strubell & Crawford, FAccT '25. https://arxiv.org/html/2501.16548v2/ · UNEP Issues Note, 21 Sep 2024. http://www.unep.org/en/news-and-stories/story/ai-has-environmental-problem-heres-what-world-can-do-about · Wang et al., *Nature Computational Science* 2024 (e-waste scenarios).
- **Findings:** All data centers ~415 TWh 2024 (~1.5% global electricity), base case ~945 TWh 2030; water ~560bn L/yr 2023 → ~1,200bn 2030 (mostly energy supply). Not AI-only; no reliable AI-only global total; companies don't separately report. Rebound/Jevons: efficiency spurs consumption; direct-emissions accounting misrepresents footprint. Lifecycle: minerals, rare earths, e-waste (GenAI e-waste 1.2–5.0 Mt cumulative 2020–2030 [FORECAST scenario]; circular strategies could cut 16–86%).
- **Implications:** *Environmental:* per-workflow carbon/water budgets and rebound caps, not efficiency alone. *Economic:* energy/water constraints become location and price risks for SMEs. *Accountability:* standardized measurement and disclosure are prerequisites; per-query figures are contested (2.9 Wh early estimates vs. ~0.3 Wh vendor claims).
- **Unresolved:** AI-only footprint; marginal vs. average grid emissions; local water/grid stress accounting.

## Finding 11 — Small and edge models

- **Sources:** Islam et al., arXiv:2511.11624, 7 Nov 2025 (IEEE MASS 2025). https://arxiv.org/abs/2511.11624 · Ngo-Ho & Chauvin, arXiv:2601.19311 (preprint).
- **Findings:** [EMP] Small language models on Raspberry Pi 5/Jetson: Jetson Orin Nano best energy/performance; Llama 3.2 best balance; TinyLlama low-power/lower accuracy. Smaller open-weights in multi-agent systems may lower energy preserving quality [preprint].
- **Implications:** Small-first routing (small model first, escalate when needed) as design pattern. *Environmental:* lower inference energy, but hardware proliferation/e-waste trade-off. *Economic:* independence from API pricing; capability ceiling. *Accountability:* local models aid privacy/audit.
- **Unresolved:** Quality thresholds by task; total lifecycle comparison vs. cloud.

## Finding 12 — AI in acquisition due diligence and integration

- **Sources:** Deloitte 2025 GenAI in M&A [SURVEY commercial, n=1,000 senior corporate/PE leaders]. ContractEval, arXiv:2508.03080, Aug 2025 [EMP benchmark]. Magesh et al., *J. Empirical Legal Studies* 2025 (legal tool hallucination 17–33%).
- **Findings:** 86% integrated GenAI into M&A workflows; 35% of adopters in due diligence. Benchmarks: most models ≈ junior legal assistant on clause risk; hallucinate findings despite "hallucination-free" marketing. Weak-journal claims (80% merger-success prediction) flagged unreliable — do not rely.
- **Researchers' conclusions vs. mine:** Demonstrated = document triage, screening, summarization with verification. Not demonstrated = autonomous investment judgment or synergy prediction at claimed accuracy.
- **Implications:** SME acquisition AI-readiness diligence (data, trapped knowledge, vendor lock-in, environmental liabilities) is an open niche. *Accountability:* tiered sign-off; auditability as valuation driver. *Economic:* diligence cost structure changes; verification ("speed tax") remains.
- **Unresolved:** Error rates in live deals; liability allocation for AI-assisted diligence.

## Finding 13 — Governance frameworks

- **Sources:** NIST AI RMF 1.0 + Generative AI Profile AI 600-1, 26 Jul 2024 (12 GenAI risks incl. environmental impacts; voluntary). EU AI Act Regulation (EU) 2024/1689: GPAI obligations 2 Aug 2025; Art. 50 transparency 2 Aug 2026; high-risk dates conflicting in secondary sources due to 2026 Digital Omnibus — verify Official Journal before relying. ISO/IEC 42001 (AI management systems).
- **Implications:** Accountability infrastructure exists but is voluntary/fragmented; SME-proportionate governance is a gap Horizon could address.
- **Unresolved:** Final EU high-risk timelines; agent-specific standards (NIST AI Agent Standards Initiative, Feb 2026, per secondary).

## Finding 14 — Forecasts to treat as forecasts

- **Source:** Gartner press release, 25 Jun 2025 [FORECAST]: >40% of agentic AI projects cancelled by end-2027 (cost/value/risk controls); ~130 real agentic vendors among thousands ("agent washing"). https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027
- **Implications:** Procurement diligence for SMEs must distinguish real capability from marketing — an accountability and economic-sustainability issue.

---

## Muse's conclusions and proposed opportunities (my inferences, not researchers')

1. **Verification as product:** evals, provenance, audit trails, tiered sign-off — scarcer than generation.
2. **Review-capacity economics:** measure recipient/reviewer cost, not producer speed; anti-workslop norms.
3. **Portable organizational intelligence:** SME-owned ontology + memory, MCP-native, exportable across models/apps, with exit rights and data-fiduciary models.
4. **Small-first routing with budgets:** per-workflow carbon/water/cost budgets and rebound caps.
5. **Skill-formation by design:** hint-mode AI, deliberate practice, protected junior tasks, unaided-performance testing.
6. **Decision-authority redesign:** who may decide what with agents; escalation; liability/insurance; agent identity.
7. **SME acquisition/integration playbook:** AI-readiness diligence at SME price points.
8. **Hardware lifecycle service:** life extension, refurbished edge hardware, e-waste take-back.
9. **Measurement infrastructure:** pre-registered SME pilots, perception-vs-measured dashboards — credibility differentiator.
10. **Cooperative models:** SME consortia sharing ontology, evals, compute, and bargaining power.

**Gap observation:** Few existing initiatives combine SME organizational learning + portable knowledge + environmental accounting + accountability. That is Horizon's potential differentiation — and an unproven integration burden.

## Repositories, communities, initiatives, and potential collaborators to follow

- **Research repositories:** arXiv (cs.AI, cs.SE, cs.CY), SSRN/HBS working papers, NBER, OECD iLibrary, IEA, Stanford HAI AI Index, NIST, ISO/IEC JTC 1/SC 42.
- **Initiatives:** Partnership on AI; Global Partnership on AI (GPAI); AI Alliance (IBM/Meta, Dec 2023); WEF AI Governance Alliance; Responsible AI Institute; Climate Change AI; Green Software Foundation; Coalition for Environmentally Sustainable AI (UNEP/ITU); OECD D4SME; Agentic AI Foundation (Linux Foundation); Stanford HAI; MIT Project NANDA; METR.
- **Communities:** FAccT, ISWC (knowledge graphs), DORA community, MCP/A2A developer communities, SME digitalization networks (OECD D4SME partners — note platform bias).
- **Potential collaborator types:** SME associations/cooperatives, community colleges (workforce), regional manufacturing extension partnerships, open-source ontology/KG projects, environmental accounting researchers.

## Unresolved questions for the next research cycle

1. What evidence would falsify H1 (organizational design as primary constraint) vs. H2–H5?
2. AI-only environmental footprint with standardized boundaries?
3. Representative SME adoption/barrier data by sector and size?
4. Longitudinal outcomes of portable ontology/memory deployments, including maintenance cost?
5. Review/verification cost curves as generation scales?
6. Final EU AI Act high-risk dates (Official Journal)?
7. Primary texts still to obtain: IEA *Energy and AI*, Stanford AI Index 2026, DORA 2025, NBER executive survey.

## Source list (selected)

McKinsey https://www.mckinsey.com/no/our-insights/the-state-of-ai · METR https://arxiv.org/pdf/2507.09089 · Dell'Acqua et al. https://pubwww.hbs.edu/faculty/Pages/item.aspx?num=68729 · RAND https://www.rand.org/t/RRA2680-1 · Gartner https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027 · OECD skills https://www.oecd.org/en/publications/ai-and-skills_f843b352-en/full-report.html · Luccioni et al. https://arxiv.org/html/2501.16548v2/ · UNEP http://www.unep.org/en/news-and-stories/story/ai-has-environmental-problem-heres-what-world-can-do-about · Anthropic https://www.anthropic.com/research/anthropic-economic-index-january-2026-report · Kumar et al. https://arxiv.org/html/2503.07993v1 · Islam et al. https://arxiv.org/abs/2511.11624 · Atlanta Fed https://www.atlantafed.org/-/media/Project/Atlanta/FRBA/Documents/research-and-data/publications/working-papers/2026/03/25/04-artificial-intelligence-productivity-and-the-workforce-evidence-from-corporate-executives.pdf · He et al. https://arxiv.org/html/2607.01904v3 · Protocol survey https://arxiv.org/pdf/2505.02279

---

# Chapter 2 — Human and Artificial Intelligence in a Common Management Framework

**Research date:** 2026-12-09 · **Status:** Internal research; not for publication
**Central concept:** Overwork. Humans experience fatigue and suffer consequences when overworked. AI does not experience biological fatigue, but the infrastructure and environment supporting its activity are subject to finite resources and cumulative strain. *AI doesn't get tired. But the world that sustains it can become exhausted.*
**Central question:** When work transfers from human intelligence to artificial intelligence, is the burden eliminated, reduced, transferred, deferred, or increased?

Chapter 1 is preserved unchanged above. This chapter maintains the same evidence labels, access labels, and attribution discipline.

## Summary of findings

Human and artificial intelligence can share a common organizational management framework **for work** — competency, responsibility, authority, accountability, workload sustainability — but not a common moral, legal, or employment status. Accountability is the irreducible asymmetry: AI can be answerable through logs; it cannot bear accountability, hold rights, or experience fatigue or welfare. Workload limits for AI protect others — grids, watersheds, reviewers, hidden workers, budgets — not the AI.

The concept is **not novel**. Green AI (Schwartz et al., 2020), frugal/sustainable AI, digital labor/employees, ghost work (Gray & Suri, 2019), burden shifting in life-cycle assessment, and rebound effects all predate or parallel it. The comparatively underdeveloped area is a single workload-sustainability ledger uniting human fatigue, reviewer burden, hidden labor, and environmental budgets. That gap is a research opportunity, not an established conclusion.

## A taxonomy of burden outcomes (collective hypothesis to test)

We distinguish four outcomes when work moves from human to artificial intelligence. Organizational accounting boundaries must not obscure consequences experienced elsewhere or by future generations:

1. **Reducing a burden** — total burden across all affected parties, places, and times genuinely falls.
2. **Transferring a burden** — burden moves to other people (reviewers, hidden workers), places (grids, watersheds), impact categories (water vs. energy), or organizations (vendors, customers).
3. **Deferring a burden** — burden moves in time: hardware replacement, e-waste, deskilling, maintenance debt, future generations.
4. **Increasing a burden** — total burden rises, e.g., rebound/Jevons effects, workslop, duplicated review.

**Not all burdens can or should be reduced to a common monetary valuation.** Health, watershed stress, skill loss, and accountability are not fully commensurable with dollars. A ledger should therefore keep multiple units visible — hours, cognitive load, kWh, CO₂e, stress-weighted water, review minutes, rework rates — rather than collapsing them into one price.

## Finding 2.1 — Workforce frameworks applied to AI agents

- **Microsoft Work Trend Index 2025** [COMMERCIAL/SURVEY n=31,000, 31 countries; secondary access]: "digital labor," "agent boss," "human-agent ratio" (proposed, not validated), "Work Chart." Vendor selling the tools.
- **Agent Accountability Framework** (Weldon/Tyler, Oct 2026; synthesis/opinion): agents inherit workforce governance — identity, reporting lines, job descriptions, performance review; non-expansive authority in delegation chains.
- **Agentic Workforce Operating Model** (Adya, Sep 2026; framework): five authority levels — observe, recommend, prepare, execute, commit — scaled to consequence and reversibility.
- **Rozalez integrative review** (Oct 2026): tool/copilot/teammate/delegate/coworker configurations; decision-authority allocation as central variable.
- **Established scaffolding:** NIST AI RMF 1.0 (Govern/Map/Measure/Manage); ISO/IEC 42001:2023 (PDCA, same structure as ISO 9001/14001/45001); EU AI Act Art. 14 human oversight (dates in flux — verify consolidated text); agent non-human identity with least privilege and audit trails.
- **Implications:** Competency/onboarding/performance analogues are coherent when they govern behavior and evidence, not inner states. *Accountability:* named human owner required. *Economic:* span-of-control claims are assertions, not measured outcomes. *Environmental:* workforce framing alone creates no resource budget.

## Finding 2.2 — Strain analogues for AI systems

- **Resource budgets:** IEA *Powering Artificial Intelligence* (2026; primary examined): data centers ~150 Mt CO₂ now, ~350 Mt by 2035 central scenario; ~40% of AI capacity in high/extremely-high water-stress areas; water-vs-energy cooling trade-off — a textbook burden shift between impact categories. https://www.iea.org/reports/powering-artificial-intelligence/executive-summary
- **Rebound:** Oliveira et al., *Sustainability* 2026 (PRISMA review, 10 studies; primary): inference often ≥ training; efficiency constrained by system feedback; need ex-ante "sustainability budgets." https://www.mdpi.com/2071-1050/18/3/1359 HotCarbon 2026: 10% efficiency gain correlated with +76.8% AI-training energy demand in a specific window — conditional, not a universal elasticity.
- **Context rot:** Chroma (Hong, Troynikov & Huber, Jul 2025; primary; 18 LLMs): performance degrades with input length — closest functional analogue to cognitive fatigue, but architectural and resettable, unlike human fatigue. https://www.trychroma.com/research/context-rot
- **Operational rest:** rate limits, throttling, carbon-aware scheduling, curtailable grid connections already exist; interactive inference cannot be time-shifted.
- **Hardware lifecycle:** embodied emissions and accelerated replacement shift burden to manufacturing/disposal; specific figures in weak sources were not relied upon.
- **Hidden human labor:** Gray & Suri, *Ghost Work* (2019); contemporary investigations document labeling/moderation/RLHF at ~$1–2/hour in investigated cases (secondary). Burden redistributed to less visible humans — shifting across geography and social position.

## Finding 2.3 — Burden shifting as established concept — RESEARCH OPPORTUNITY 1

In life-cycle assessment, **burden/problem shifting** is established: reducing impact at one lifecycle stage, region, or impact category while increasing it elsewhere (UNEP International Resource Panel glossary; EU life-cycle thinking aims to avoid it). AI adds shift dimensions LCA traditionally underweights: shifting to human attention/skill and to hidden workers.

**Research opportunity (not a Horizon conclusion):** extend burden-shifting analysis from environmental LCA to organizational workload management — a burden-shift audit before scaling any human→AI work transfer, classifying expected outcomes as reduce / transfer / defer / increase across people, places, impact categories, and time, including future generations.

## Finding 2.4 — Sustainability accounting: integrate, don't reinvent

- **LCA:** cradle-to-grave boundaries; Green AI review (arXiv:2511.07090, 103 studies) maps lifecycle to LCA stages with PDCA governance; gaps in water and Scope 3.
- **Carbon accounting:** GHG Protocol — Scope 2 (own electricity), Scope 3 Cat. 1 (purchased AI services), Cat. 2 (hardware), Cat. 11 (customer use). Critical gap: no major provider publishes per-query energy; workload figures are modeled (e.g., EcoLogits) with wide uncertainty — label modeled vs. measured.
- **Water accounting:** direct cooling vs. upstream power-generation water (larger share); stress-weighted litres matter more than global totals.
- **Environmental management:** ISO 14001/EMAS (PDCA, lifecycle perspective) is structurally integrable with ISO/IEC 42001 (AI) and ISO 45001 (occupational health & safety) — one integrated management system can hold human safety, environment, and AI in a single loop.
- **Workforce management:** competency models, job design, delegation/authority matrices, span of control (to be re-derived for agents), occupational health workload limits (WHO/ILO baseline below).

**Collective hypothesis:** existing accounting, LCA, workforce, and environmental management frameworks can be integrated or extended rather than reinvented — ISO's shared PDCA structure is the institutional evidence. What is missing is the connective ledger, not new foundations.

## Finding 2.5 — The workload sustainability ledger — RESEARCH OPPORTUNITY 2

**Proposed instrument (synthesis, not sourced finding):** a single management ledger per workflow/agent, in multiple units, against absolute caps:
- Human: hours, cognitive load, approval/review minutes, rework caused, rotation/recovery.
- Hidden labor: labeling/moderation/review hours where known.
- Environmental: energy, CO₂e, stress-weighted water per successful outcome (not per query), plus absolute totals vs. ex-ante budget — intensity metrics alone are rebound-blind.
- Economic: compute/API cost, review labor cost, cost per successful outcome.
- Accountability: named accountable owner, authority level (observe→commit), audit-trail completeness, escalation rate.

**Research opportunity:** design, pilot, and validate such a ledger — including whether it changes decisions — rather than assuming its value. No empirical study was found showing workforce terminology or ledgers causally improve recognition of AI burdens; that is a hypothesis requiring field research.

## Finding 2.6 — Human–AI teaming, oversight fatigue, deskilling

- **Human overwork baseline:** WHO/ILO 2021 (meta-analyses, >768k participants): ≥55 h/week associated with +35% stroke risk, +17% ischemic heart disease death risk. This is what overwork means for humans; no AI analogue carries comparable moral weight.
- **Oversight degrades the overseer:** Mitchell, Ghosh & Passi (2026; position paper; primary): approval fatigue, vigilance/skill erosion; lineage to Bainbridge's "Ironies of Automation" (1983). https://arxiv.org/html/2608.23642v4
- **Workslop:** BetterUp + Stanford (HBR Sep 2025; survey n=1,150; secondary): ~40% received, ~1h56m per incident, ~$186/employee/month extrapolated — producer books speed, recipient absorbs verification.
- **Collaboration not automatically synergistic:** Vaccaro, Almaatouq & Malone (2024; meta-analysis, 106 experiments): human–AI beats human alone but worse than best solo performer on average (g = −0.23); ratios must be task-specific.
- **Deskilling:** emerging, small/observational/vendor studies; direction consistent, magnitude unsettled.

## Finding 2.7 — Accountability laundering — RESEARCH OPPORTUNITY 3

- **Evidence:** anthropomorphism deflects blame — *Collabra: Psychology* (2026; n=309 + 430; secondary): anthropomorphic design increased trust and blame directed at the AI, displacing responsibility from creators (r = −0.68). Placani (2024): anthropomorphism as hype and fallacy distorting judgments of moral status, responsibility, trust.
- **Terminology collision:** vendor "digital labor" (purchased agent capacity) vs. critical "digital labor/ghost work" (hidden humans) — same phrase, opposite meanings.
- **Research opportunity (not a Horizon conclusion):** investigate accountability laundering as an unintended consequence of common workforce terminology — when does "employee/boss/performance review" language improve governance, and when does it launder responsibility away from named humans and institutions? Guardrails to test: workforce terms for work governance only, always paired with named accountable human, absolute resource budgets, and explicit statement that AI holds no rights, welfare, or responsibility.

## Where the analogy breaks down (established critique)

1. No subjective fatigue, welfare, or rights; limiting AI workload protects others, not the AI.
2. Accountability cannot transfer; workforce language carries documented laundering risk.
3. Copyability/24-7/reset vs. embodied, path-dependent human capacity; ratios must be re-derived.
4. Brittle, distribution-bound competence; silent degradation (drift, context rot); "training" creates no judgment or duty.
5. No consent, negotiation, or exit; onboarding/offboarding is configuration management.
6. Visibility asymmetry: compute invoice is visible; watershed and reviewer's evening are not.

## Proposed common framework (synthesis for testing)

| Dimension | Human worker | AI agent | Shared artifact |
|---|---|---|---|
| Competency | Qualifications, supervised practice | Evals on representative tasks, failure modes | Capability sheet with limits |
| Responsibility | Job description | Mandate, tools, data, prohibitions | Role charter |
| Authority | Delegated decision rights | Least-privilege identity, limits, human gates | Authority matrix (observe→commit) |
| Accountability | Person + institution | Institution only; logs reconstruct actions | Named accountable owner |
| Workload sustainability | Hours, cognitive load, recovery | Compute/energy/water/carbon budget, context limits, review burden imposed | Workload ledger with absolute caps |
| Performance | Review, development | Monitoring: quality, drift, cost/outcome, rework | Periodic review + decommissioning criteria |
| Burden check | Overtime, subcontracting | Hidden labor, grid/water stress, reviewer fatigue, rebound | Burden-shift audit (reduce/transfer/defer/increase) |

## Could not verify / open questions

- No validated human-agent ratio or span formula exists in sources found.
- Per-workload provider environmental data unpublished; figures modeled.
- EU AI Act high-risk dates in amendment flux.
- Deskilling magnitudes unsettled.
- Whether workforce terminology/ledgers causally improve burden recognition — untested.
- How to weight incommensurable burdens (health, water stress, skill, carbon, money) without false common valuation — open design and ethics question.

## Chapter 2 sources (selected)

IEA https://www.iea.org/reports/powering-artificial-intelligence/executive-summary · Oliveira et al. https://www.mdpi.com/2071-1050/18/3/1359 · Chroma https://www.trychroma.com/research/context-rot · Mitchell et al. https://arxiv.org/html/2608.23642v4 · WHO/ILO https://www.who.int/news/item/17-05-2021-long-working-hours-increasing-deaths-from-heart-disease-and-stroke-who-ilo · Vaccaro et al. https://pubmed.ncbi.nlm.nih.gov/39468277/ · Gray & Suri via https://www.technologyreview.com/2019/05/31/103015/the-ai-gig-economy-is-coming-for-you/ · EU AI Act Art. 14 https://www.regulatoryai.eu/en/article/14/ · Collabra https://online.ucpress.edu/collabra/article/12/1/161757/218332/The-Effects-of-AI-Anthropomorphism-on-Trust-and · UNEP IRP glossary https://www.resourcepanel.org/glossary · Green AI review https://arxiv.org/html/2511.07090 · HotCarbon https://hotcarbon.org//assets/2026/paper-28.pdf

*Established research, collective hypotheses, and proposed innovations are distinguished throughout. The three research opportunities — burden shifting extended to workload management, the workload sustainability ledger, and accountability laundering — are preserved as opportunities to investigate, not Horizon 2032 conclusions. Nothing in this brief is for publication.*

---

# Chapter 3 — Commercial and Market Research Branch

**Research date:** 2026-12-09 · **Status:** Internal investigation; not marketing strategy; not for publication
**Standards:** Advertised ≠ demonstrated; advertised demand ≠ actual demand; potential gap ≠ validated opportunity. Chapters 1 and 2 preserved unchanged.

## Commercial evidence taxonomy (collective distinction)

These are different forms of commercial evidence and must not be conflated:
- **Contracted revenue / bookings** (e.g., Accenture gen-AI bookings) — seller-reported, definition-dependent.
- **Procurement ceilings / framework values** (e.g., GSA hourly ceilings, UK framework maxima) — maximums, not spend.
- **Advertised pricing** (SME packages, courses, tool tiers) — asking prices; uptake unknown.
- **Company valuations / capital committed** (deployment ventures) — investor belief, not customer expenditure.
- **Realized customer expenditure** (awarded contract values, median contract data, ARR) — strongest demand evidence, rarest to obtain.

## Aggregate vs. individual sustainability (collective distinction)

Aggregate environmental resource consumption and individual workload efficiency are different quantities; **both may increase simultaneously**. Per-task energy efficiency can improve while total data-center electricity, water, and emissions rise through scale and rebound (IEA: ~415 TWh 2024 → ~945 TWh forecast 2030). Efficiency claims must therefore always be paired with absolute totals and boundaries.

## Finding 3.1 — A real paid enterprise market; a thin SME micro-market

- Accenture: $5.9bn gen-AI bookings FY2025 [COMMERCIAL, company-reported via secondary]. BCG ~25% of 2025 revenue from AI (secondary). Enterprise firms publish no rates — quote-only is itself a market signal.
- UK procurement (primary notices): DWP £9m to IBM (extensions to £27m); MoD £17.5m framework, 49 tenders; MoD Enterprise AI £19m to PA Consulting. https://www.find-tender.service.gov.uk/Notice/060504-2025
- Model-lab deployment ventures (May 2026): OpenAI Deployment Co >$4bn capital, ~$10bn valuation; Anthropic Ode ~$1.5bn — valuations/capital, not realized customer expenditure; terms secondary/unverified.
- SME packages (advertised): audits $600–$997; projects $500–$9,500; retainers $600–$2,500/mo. One pricing page verified live (Zen Design: Starter Build $6,500–$9,500, Care $750/mo). https://zendesign.dev/pricing **No uptake, retention, or outcome data published.**
- Pricing dispersion: GSA ceilings $56–$485/hr small firms (median $174) to $367–$1,291/hr McKinsey/BCG — ceilings, not transaction prices. Fractional CAIO ~$218/hr marketplace average, $8k–$35k/mo guides; full-time CAIO ~$380k cash (Heidrick 2025, n=151 US) [SURVEY].
- Certifications free–$5,650; **no industry-standard agentic certification exists** (a seller states this); no demonstrated wage premium; university-branded programs often non-credit via intermediaries.

## Finding 3.2 — Terminology layers, not replaces

Prompt ⊂ context ⊂ loop ⊂ harness engineering: nested layers emerging as constraints moved. Anthropic (29 Sep 2025) calls context engineering the "natural progression" of prompt engineering. Standalone Prompt Engineer postings fell ~40% (2024–25) while prompt skill mentions rose ~3× — absorption into other roles, not obsolescence. Value mapping is Lean value-stream mapping reapplied. Forward Deployed Engineer = embedded software engineering + systems integration + consulting discovery (Palantir origin). Context engineering overlaps knowledge management/enterprise architecture; harness overlaps platform/SRE/security; loop overlaps process design/control theory; AI transformation overlaps change management/operating-model design.
**Implication:** emerging disciplines largely repackage and extend established ones; Horizon should map lineage honestly rather than claim or accept novelty by renaming.

## Finding 3.3 — Demonstrable demand

- FDE postings up ~5–12× YoY by several counts (Kello: 4,220 new Q3 2026 vs. 857 Q3 2025; Revealera median advertised $173,816) — direction consistent, level uncertain, relabeling caveat explicit.
- Market size is scope-dependent: AI consulting 2026 $11.91bn (Fortune Business Insights) vs. ~$30bn (Market Data Forecast); Gartner AI services $576.5bn 2026 shifting toward indirect/configure work; $2.5tn is all AI spend, not consulting. **Do not sum.**
- Demand evidence strongest for deployment/integration labor; weakest for standalone advisory titles.

## Finding 3.4 — Competencies paid for vs. marketed

Paid for: production engineering (≥95% of FDE postings), LLM/RAG (≥80%), customer discovery (≥70%), workflow redesign (McKinsey high performers 55% vs. 20%), verification/governance. WEF 2025 (>1,000 employers): analytical thinking top core skill (69%); AI/big data fastest-growing. Marketed: prompt techniques, framework names, certificates — no demonstrated hiring premium. Accountability failure case: Deloitte Australia A$440k report with fabricated citations, >A$97k refund, AI disclosed only in revision — verification competence missing at a firm selling AI governance.

## Finding 3.5 — Tooling by problem area

Evals/observability $19–$249/mo entry, transparent pricing, effectiveness mostly vendor-claimed. Governance quote-only except IBM watsonx from $3,500/mo. Knowledge/ontology: Glean reported $45–$75/user/mo, ~100-seat minimum, median contract ~$99k; Palantir ~$1m+/yr — enterprise minimums exclude SMEs; portability/lock-in unexamined. Carbon: CodeCarbon/EcoLogits free vs. quote-only Watershed/Persefoni. C2PA provenance: >200 orgs, patchy adoption, verifies origin not accuracy. Agent-workforce services $19–$7,500/mo advertised, unverified — agent-washing risk (Gartner: ~130 genuine agentic vendors among thousands).

## Finding 3.6 — SMEs: supply gap documented, opportunity not validated

Official surveys (Census BTOS >117k firms; Fed SBCS 5,248; OECD 5,232 SMEs): top barrier "not applicable" 54–63%; cost only 6–16% (US). Users cite accuracy 46%, tool-fit 43%. Enterprise minimums document a supply gap tailored away from SMEs. **Validated commercial opportunity is not demonstrated** — no uptake, ROI, retention, or seller-profitability data found. EU AI Act sandboxes free/priority for SMEs (national deadline 2 Aug 2027).

## Finding 3.7 — Claims audit

- **Productivity:** supported narrowly [EMP RCTs]: Copilot +26% dev tasks (n=4,867); writing −40% time (n=453); email −3.6h/wk heavy users (n=7,137), meetings unchanged.
- **Profitability:** weak [SURVEY]: McKinsey n=1,993 — 88% use, 39% any EBIT, ~6% ≥5% EBIT. MIT "95% fail" is a misreading of a preliminary study (52 interviews/153 survey; ~25% of piloting firms reached production).
- **Accessibility:** mixed; screen-reader failures in major tools (small studies); preference ≠ effectiveness.
- **Sustainability:** contradicted in aggregate (IEA energy/emissions growth) despite per-task efficiency — see aggregate vs. individual distinction above.

## Additional research questions (introduced 2026-12-09)

1. Is perceived AI irrelevance among SMEs attributable to genuine applicability limitations, inadequate customer understanding, or inadequate translation of capabilities into relevant business solutions?
2. Are prompt, context, loop, and harness engineering hierarchical disciplines, overlapping disciplines, or complementary competencies?
3. How do Forward Deployed Engineer, fractional Chief AI Officer, and agentic AI consulting responsibilities relate to established enterprise architecture, systems integration, executive leadership, and organizational transformation roles?
4. Which existing commercial offerings address the intersection of organizational intelligence, workforce management, environmental sustainability, technological independence, and accountability?
5. What evidence exists of actual customer expenditure, successful implementation, measurable value, repeat business, and customer retention among SME AI consulting providers?

## Could not verify

Enterprise transaction prices; SME uptake/profitability/retention; certificate wage premium; tool effectiveness benchmarks; deployment-venture terms/outcomes; Gartner >40% agentic cancellation (forecast for end-2027, not a count); reconciled FDE counts across sources.

*Advertised capabilities, demonstrated capabilities, advertised demand, actual demand, potential gaps, and validated opportunities are distinguished throughout. Nothing in this chapter is for publication.*
