# Reconciling this review with Fabrizio et al., Cochrane 2020 (CD013465.pub2)

Reference: Fabrizio V, Trzaski JM, Brownell EA, Esposito P, Lainwala S, Lussier MM, Hagadorn JI. *Individualized versus standard diet fortification for growth and development in preterm infants receiving human milk.* Cochrane Database of Systematic Reviews 2020, Issue 11, Art. No. CD013465, DOI 10.1002/14651858.CD013465.pub2. Searches run to **20 September 2019**.

## Headline discrepancy

| | Cochrane 2020 | This session |
|---|---|---|
| Conclusion on growth | Individualized fortification "probably increased weight gain during the intervention" — moderate certainty | No demonstrated effect on growth; very low to low certainty throughout |
| Weight gain velocity | typical MD **1.88 g/kg/d (1.26 to 2.50)**, 6 studies, 345 participants | MD **0.80 g/kg/d (−3.75 to 5.34)**, 3 trials, 168 infants |
| Pooling model | Fixed-effect inverse-variance ("typical MD") | Random-effects DerSimonian–Laird with small-sample (HKSJ) correction as primary |
| I² on that outcome | 87% | 84% |
| Safety outcomes | Uncertain — mortality, BPD, NEC, sepsis, ROP, osteopenia, length of stay | Uncertain — same direction of conclusion |
| Neurodevelopment | No study reported severe neurodevelopmental disability | Bayley-III at 2 years from one trial, no difference |

The two reviews agree completely on safety and clinical outcomes. They disagree only on growth, and that disagreement decomposes into three separable causes.

## Cause 1 — almost no overlap in included trials

The evidence sets share **one** trial.

| Cochrane 2020 included | Present in this review? |
|---|---|
| Agakidou 2019 | yes — included in both |
| Rochow 2020 (= our "Rochow 2021", PMID 32446787) | yes — included in both, but extracted from a different report (below) |
| Hair 2014 (+ Hair 2016 secondary) | no — full text never obtained; left awaiting classification |
| Moro 1995 | no — full text never obtained (adjustable, urea-guided) |
| Arslanoglu 2006 | no — full text never obtained (adjustable, urea-guided) |
| Kadioglu Simsek 2019 | no — full text never obtained (three-arm, adjustable + targeted) |
| Bulut 2019 | no — excluded here as having no standard-fortification arm |

| This review included | In Cochrane 2020? |
|---|---|
| Agakidou 2019 | included |
| Rochow 2021 | included (as Rochow 2020) |
| Maas 2017 | **explicitly excluded** — "participants did not receive human milk exclusively" |
| Quan 2020 | **explicitly excluded** (as Quan 2019) — "participants did not receive human milk exclusively" |
| Parat 2020 | published after the September 2019 search |
| Seliga-Siwecka 2023 | published after the search |
| Belfort 2026 | published after the search |

So of the seven trials pooled here, two were judged ineligible by the Cochrane authors, three did not exist at the time of their search, and two are common to both. Of their seven, four are unavailable to this review because the full texts could not be retrieved — including the entire adjustable-fortification literature, which in their analysis produced the *largest* growth effect (MD 2.86 g/kg/d, 1.69 to 4.03).

Two points of agreement on exclusions: both reviews excluded Morlacchi 2016 as not randomized, and both excluded studies in which fortification was not individualized in any arm.

### The exclusivity criterion is a real, substantive disagreement

Cochrane required human milk **exclusively**; this review accepted infants receiving human milk as the basis of feeds. That single criterion removes Maas 2017 and Quan 2020 from their analysis and is the only reason those two trials appear here. It is a defensible criterion in either direction — theirs isolates the intervention from formula-driven nutrient variation; ours reflects how fortification is actually practised — but it should have been flagged explicitly as a deviation, and the review's eligibility section should say so.

### One overlapping trial, two different extractions

For Rochow, Cochrane extracted weight gain velocity as 21.2 ± 2.5 (n = 52) versus 19.3 ± 2.4 (n = 51). This review extracted 21.70 ± 2.30 (n = 34) versus 19.20 ± 2.20 (n = 35), because the primary report was never obtained and the data came from a later report of the same trial. The trial-level effect is similar (≈ +1.9 vs +2.5 g/kg/d) but the weight it carries is roughly a third smaller here. That is a data-extraction gap in this review, not a genuine difference of opinion.

## Cause 2 — fixed-effect versus random-effects pooling

This is the largest single contributor, and it is testable. Re-pooling **Cochrane's own extracted data** for weight gain velocity:

| Model applied to the Cochrane 2020 data | MD (g/kg/d) | 95% CI |
|---|---|---|
| Fixed-effect inverse-variance (as published) | 1.88 | 1.26 to 2.50 |
| Random-effects DerSimonian–Laird | 3.30 | 1.32 to 5.29 |
| Random-effects with small-sample (HKSJ) correction | 3.30 | −0.89 to 7.50 |

The fixed-effect calculation reproduces their published estimate exactly, which validates the extraction. But their reported I² for this outcome is 87%, and at that level of heterogeneity a fixed-effect estimate is not an average treatment effect — it is a precision-weighted average of effects that are not estimating the same quantity. Under random effects the point estimate nearly doubles and the interval widens fourfold; under the small-sample correction appropriate to k = 7 it crosses the null. Their 95% prediction interval, had it been reported, runs −1.77 to 8.38 g/kg/d.

Cochrane's own methods section commits to this model in advance ("we will assume a fixed-effect model"), and the review applied it as planned even where I² reached 94%, downgrading for inconsistency in GRADE instead of changing the model. That is internally consistent with their protocol, but it is why their confidence intervals are narrow and this review's are wide.

Applied symmetrically: on **this review's** three trials, a fixed-effect model gives MD 1.22 g/kg/d (0.44 to 2.00) — a nominally significant benefit in the same direction as theirs. The null result reported here is a consequence of the random-effects choice, not of the newer trials disagreeing in direction.

## Cause 3 — the multi-arm trial is counted twice

In Cochrane's Analysis 1.1, Kadioglu Simsek 2019 contributes two rows — one for its targeted arm and one for its adjustable arm — and both rows carry the **identical** control-group mean and SD (12.72 ± 6.38, n = 10). The footnote states the control infants were divided between comparisons, but the control mean and SD are reused rather than the arm being split or the comparisons combined. Those two rows are also the extreme outliers of the analysis (MD 12.06 and 11.28 g/kg/d, against 0.5–3.1 for every other trial).

Removing that trial from their dataset:

| | MD (g/kg/d) | 95% CI | I² |
|---|---|---|---|
| Fixed-effect, Kadioglu Simsek removed | 1.47 | 0.84 to 2.11 | 54% |
| Random-effects DL, Kadioglu Simsek removed | 1.36 | 0.36 to 2.36 | 54% |

Their I² of 87% falls to 54%, and the fixed- and random-effects estimates converge. Most of the heterogeneity they downgraded for, and much of the effect size, traces to one small three-arm trial whose control data are double-counted.

## What this means for each review

**Where Cochrane 2020 is stronger.** A peer-reviewed search of CENTRAL, Ovid MEDLINE, CINAHL, ICTRP, ClinicalTrials.gov and ISRCTN with reference-list handsearching; two authors screening independently; two randomly assigned extractors per study; two independent risk-of-bias assessors. That search obtained the four full texts this review could not, which is the difference between analysing the adjustable-fortification literature and omitting it.

**Where this review is stronger.** Five trials published since their search, including the two largest and methodologically strongest (Seliga-Siwecka 2023, Belfort 2026); a pooling model that propagates rather than suppresses between-trial heterogeneity; body-composition and delivered-nutrient outcomes that reveal the standard-fortification comparator is not one intervention; and leave-one-out influence analysis.

**A search gap found by this comparison.** Cochrane lists Brion 2020 (Brion LP et al., *J Perinatol* 2020;40(4):655-65, PMID 32071367) as awaiting classification. This review's study register holds that same PMID under the label "Kanmaz 2020" with eligibility unresolved — a mislabelled record, not a missed one, but the eligibility question is still open in both reviews and should be resolved in either.

## Bottom line

The disagreement is not that newer trials contradict older ones. Direction of effect on weight gain velocity is positive in both evidence sets under a common model. The disagreement is that (i) the two reviews analyse nearly disjoint trial sets, chosen partly by a milk-exclusivity criterion that only one review applied, and (ii) a fixed-effect model applied at I² = 87% produces a narrow interval and a "probably increases" verdict where a random-effects model on the same numbers produces an interval consistent with no effect. An honest joint reading is that individualized fortification plausibly raises short-term weight gain velocity by roughly 1 to 2 g/kg/d, with between-trial variation large enough that the true effect in any given unit could be zero, and with no demonstrated effect on any clinical outcome in either review.
