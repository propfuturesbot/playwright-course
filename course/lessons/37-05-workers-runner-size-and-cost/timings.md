# Orderly suite: workers, shards and machine time

Measured 2026-12-12 on the course laptop (18 CPU cores), not on GitHub
runners. Suite: the 11 tests of lecture 37.2 (10 run, 1 `fixme`).
Each run starts its own Orderly. "Wall" is the whole command, start to
end, so it includes starting Orderly and the browser.

| Setup | Wall time | Machine time |
|---|---|---|
| 1 machine, `--workers=1` | 6.7 s | 6.7 s |
| 1 machine, `--workers=2` | 5.2 s | 5.2 s |
| 1 machine, `--workers=4` | 4.9 s | 4.9 s |
| 4 shards, 1 worker each | 4.7 s (slowest shard) | 9.8 s (1.5 + 2.3 + 4.7 + 1.3) |

The four shard rows were run one after another on the same laptop;
on CI they run at the same time on four runners, so the wall time is the
slowest shard and the machine time is the sum.

Real Actions runs on 2026-12-13, `ubuntu-latest`, one worker count per runner
(run 49127018452) and the four shards of lecture 37.3 (run 49127013539).
"Job" is the whole job, setup included; "Tests" is the test step's own summary.

| Setup | Job time | Tests | Run time (Usage page) |
|---|---|---|---|
| 1 runner, `--workers=1` | 58 s | 8.0 s | |
| 1 runner, `--workers=2` | 45 s | 7.0 s | |
| 1 runner, `--workers=4` | 35 s | 6.5 s | |
| (the three runners above together) | | | 2m 18s |
| 4 shards, 1 worker each | 49 s / 40 s / 47 s / 34 s | 2.2 / 3.7 / 5.6 / 1.9 s | 2m 50s |
