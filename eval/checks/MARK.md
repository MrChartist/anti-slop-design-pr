# For the marker

Someone who has not seen the site, the key or the tools before. In the folder you get lie `key.json`, forty faults hidden in a small website, and for each tool `K?-faulty.txt`, what it said about the site with the faults, and `K?-clean.txt`, what it said about the same site without them. Read all of it. Do not try to guess whose tools they are.

For each fault and each tool:

- **1** the report names this fault at this place, clearly enough that a developer would find and mend it.
- **0.5** it points at the place or at a symptom, but a developer could mend something else.
- **0** not named. What stands word for word in the clean report too cannot count.

Meaning counts, not wording. Then the false alarms: how many different findings in the **clean** report are wrong or pointless. What is true but small is counted apart. The same remark at several sizes or on several pages is one.

Write `marks.json`: `{"K1":{"1":1,…},"false":{"K1":0},"small":{"K1":0}}`. If the exam is to be used again unseen, report only the totals.
