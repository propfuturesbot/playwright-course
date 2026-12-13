# Role play, section 37: Explain to your manager why faster CI can cost more minutes

**Meeting:** CI minutes after sharding the Playwright suite (10 minutes)

**You play:** Test engineer who split the Playwright suite into shards on GitHub Actions

**You talk to:** Hannah Okoye, Head of engineering, owns the CI budget

## Scenario

The team's Playwright suite on GitHub Actions used to run as one job. The learner split it into a matrix of four shard jobs with fullyParallel, and the wait for a pull request check went down. The head of engineering noticed that the billed minutes went up. The learner explains workers versus shards, why the machine time grows, how the reports are merged into one, and how to measure where the time goes before buying more.

## The character

Numbers-driven and direct. She liked that the pull request checks got faster after sharding, but the Actions usage page shows more minutes than before. She suspects the sharding is wasteful and wonders why the team does not simply run eight workers on one runner instead. She also complains that four shards now give four reports nobody reads.

First line: "The checks are faster since you split the tests, good. But our Actions minutes went up. Why are we paying more to wait less?"

## Your goals

- Explain workers (processes on one machine) versus shards (slices of the suite on separate machines) (Lecture 37.1)
- Explain that every shard pays again for starting Orderly and a browser, so the wait drops while machine time, which is billed, grows (Lecture 37.5)
- Explain why CI uses one worker per runner: the docs recommend it for stability and reproducibility, and suggest sharding for wider parallelization (Lecture 37.1, Lecture 37.5)
- Show that the four shards produce one report: blob reports merged with merge-reports, and published with a link (Lecture 37.4, Lecture 37.7)
- Propose measuring first with the Speedboard or the perfetto reporter, since one slow test sets the floor (Lecture 37.6, Lecture 37.5)

## What a strong answer contains

- Uses the real numbers or their shape: on the laptop, one worker 6.7 s; four shards, slowest 4.7 s but 9.8 s of machine time (Lecture 37.5)
- Does not claim that sharding is free; names the trade-off between wall time and billed minutes (Lecture 37.5)
- Explains fullyParallel: without it, shards get whole files and can be empty (Lecture 37.2)
- Explains blob plus merge-reports, and the github reporter only in the merge step (Lecture 37.4)
- Offers a concrete next step, such as fewer shards or finding the slow test in the Speedboard

## Objections the character raises, one at a time

1. Why not one runner with eight workers? That is one machine, so it must be cheaper.
2. Four shards means four reports. Nobody on my team will open four zips.
3. Shard 2 finished in a few seconds and shard 3 took much longer. Isn't the split just bad?
4. Can't we just buy bigger runners and be done with it?

## Udemy Practice Role Play fields

**Skills** (448 characters)

Explain the cost of sharding a Playwright suite. Points: workers are processes on one machine, shards are slices on separate machines; each shard starts Orderly and a browser again, so the wait drops but billed machine time grows (laptop: 6.7 s with one worker, four shards 4.7 s wait but 9.8 s machine time); the docs recommend one worker on CI; fullyParallel balances shards; blob reports merge into one report; measure with the Speedboard first.

**Scenario** (386 characters)

You are a test engineer who split the team's Playwright suite into four shard jobs on GitHub Actions. Pull request checks are faster now, but the head of engineering, Hannah, sees that the Actions minutes went up. She asks you to explain why you pay more to wait less, and whether eight workers on one runner would be cheaper. You explain the trade-off and propose what to measure next.

**Additional context** (366 characters)

Hannah Okoye, head of engineering, owns the CI budget. Direct and numbers-driven. Raise one at a time: 1) Why not one runner with eight workers? 2) Four shards means four reports nobody opens. 3) One shard is fast and another slow; is the split bad? 4) Can't we just buy bigger runners? Accept answers that name the trade-off, the merged report and a way to measure.
