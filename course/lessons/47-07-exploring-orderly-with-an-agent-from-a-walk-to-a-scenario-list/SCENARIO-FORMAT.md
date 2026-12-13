# Scenario format

One table row per scenario. A person reads the list, deletes
what is not worth testing, and only then is anything automated.

| Field    | What goes in it                                     |
|----------|-----------------------------------------------------|
| id       | Feature prefix and number, for example `ORD-03`    |
| priority | `P1` must work, `P2` should work, `P3` nice to have |
| type     | `happy`, `validation`, `role`, `edge`               |
| steps    | Numbered steps a person can follow                  |
| expected | What the user sees afterwards                       |

| id | priority | type | steps | expected |
|----|----------|------|-------|----------|
| ORD-00 | P1 | example | 1. Open /orders/new 2. ... | ... |
