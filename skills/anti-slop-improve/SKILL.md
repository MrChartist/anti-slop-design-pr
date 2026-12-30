---
name: anti-slop-improve
description: Keeps the anti-slop-design-pro kit ahead of the model using it. Use when a new model arrives, when pages made with the kit start to resemble each other, when someone corrects a design in a way that should last, or when asked to improve, calibrate, re-test or prune the design rules.
---

# Improve the kit

Design advice ages. A rule that stopped one model's bad habit does nothing for a model without the habit, and then it only holds it back. So nothing in the kit is kept because it is there. It is kept because pages made with it win.

`antislop` below means `node <anti-slop-design-pro folder>/scripts/cli.mjs`.

## 1. Find out what this model does by habit

```
antislop calibrate --briefs
```

Build a page for at least six of the briefs with the model you use now. No kit, no advice, one attempt each, saved as `one.html`, `two.html` and so on. Use a fresh agent for each so they do not learn from one another. Then:

```
antislop calibrate <that folder>
```

It writes `antislop.calibration.json`. From then on the deal avoids the faces, hues and layouts this model reaches for unprompted. It also lists the rules that stayed quiet. A quiet rule is a candidate for removal, not proof: six pages are few.

## 2. Change one thing

Pick the weakness that cost most, in this order: people could not understand the page, something was broken, it looked like every other page, it was dull. Change one rule, composition, part or paragraph. Prefer deleting to adding. Before you write a new rule, look at the next correction it will cause: "no purple" made everything cream.

A new rule needs three things: a page it catches, a good page that looks similar and is not caught, and a fix that is not simply the opposite.

## 3. Prove it without knowing which is which

1. Take three briefs that were not used to find the problem.
2. Build each twice with the same model, once with the kit as it was and once with the change.
3. Screenshot both at 1440 and 390. Name them A and B by coin toss.
4. Give the pairs to a judge that has not seen this conversation and does not know a kit exists. Ask, for each: which is clearer to a stranger, which is better made, which is more its own, which would you ship, and why.
5. **Keep the change only if it wins "ship" more often than it loses and does not lose on "clearer".** A tie means drop it: a shorter kit is better than a longer one.

Do this for removals as well. If pages without a rule are as good, the rule goes.

## 4. Write it down

```
antislop lesson add "Prices beside the thing, not in a table below: won 3 of 3 for shops"
```

Lessons are shown before every deal in that project. For the kit itself, change the engine (`scripts/lib/rules.mjs`, `voices.mjs`, `compositions.mjs`, `houses.mjs`, `assets/components/`), run `npm run build && npm test`, and add the result to `eval/RESULTS.md`, losses included.

## What not to do

- Do not tune until the meters read zero. They count resemblance to known habits. A dull page scores zero.
- Do not judge your own pages. You will prefer what you just argued for.
- Do not add a page you like as a template. It becomes the next thing everything looks like.
- Do not loosen the floor: contrast, keyboard, phone width, reduced motion.
