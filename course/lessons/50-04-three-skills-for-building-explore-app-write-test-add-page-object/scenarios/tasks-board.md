# Tasks board (/tasks) scenarios

Explored as manager in a fresh workspace. Seed: 3 tasks per column.

| id | priority | type | steps | expected |
|---|---|---|---|---|
| TASKS-01 | P1 | happy | 1. Drag "Call new leads" from To do to Done | Done shows 4 tasks, To do 2 |
| TASKS-02 | P1 | keyboard | 1. Open "Move to..." on a To do card 2. Choose Done | Same as TASKS-01 |
| TASKS-03 | P2 | happy | 1. Add task "Order new toner" | It is the last card of To do |
| TASKS-04 | P2 | negative | 1. Add task with an empty title | "Enter a task title." |
| TASKS-05 | P3 | role | 1. Sign in as viewer 2. Drag a card | To decide: allowed today |

Report: 5 scenarios. No probable bug confirmed. Elements without
role or label: the column counts ("3 tasks"), covered by the test
ids `column-count-todo`, `column-count-doing`, `column-count-done`.
