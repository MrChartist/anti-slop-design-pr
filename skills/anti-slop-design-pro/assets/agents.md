## Interface design

For anything a person will look at, use the `anti-slop-design-pro` skill (`.claude/skills/anti-slop-design-pro/SKILL.md`). In short:

- Two looks to avoid: the generated default (indigo gradient, Inter, icon cards) and the costume that replaced it (cream paper, tasteful serif, terracotta italics, tiny capitals over headings, 01 02 03). Do not fix one by moving to the other.
- Every choice must be made for this subject. If a competitor's name could go on it, it is not done.
- Existing screens win: read a neighbour and the tokens before adding anything.
- Only real facts. No invented customers, numbers, quotes or history.
- New page: `node .claude/skills/anti-slop-design-pro/scripts/cli.mjs direct "<subject>" --mode persuade` and pick one direction.
- Before calling it done: `… cli.mjs look <file or url> --out shots/`, open the screenshots, fix the floor, then judge the rest.
