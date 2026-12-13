# api

Layer: API clients. One base client plus one client per resource (customers, orders, products).
Rule: return the status and the body; never assert.
Files: <resource>.client.ts, class <Resource>Client
