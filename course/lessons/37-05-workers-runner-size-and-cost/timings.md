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

To fill in on recording day from real Actions runs: the same four rows
on `ubuntu-latest`, with each job's billed minutes.
