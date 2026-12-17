# AWAPART66 AI Control Center — sandbox
Standalone, isolated dashboard. Node.js 18+; no dependencies or API credentials. No deployment, no production DB, no scheduled background process, no actual AI calls. All seven divisions default disabled; simulation paused and daily cost limits zero.
 
## Run locally
From the repository root:
```sh
node --test ai-workforce/control.test.mjs
node ai-workforce/server.mjs
```
Open http://127.0.0.1:8787 on the same computer. Use an existing checkout of branch ai-workforce-v1 or download its ZIP from GitHub. Use DevTools responsive mode for mobile preview. Do not expose this local sandbox over the public Internet; it has no multi-user authentication.

## Try
1. Enable one division in Divisi, set its simulated daily limit, and set overall limit in Batas biaya.
2. Add a read/draft task, or create a daily WIB schedule. Enable simulation and select Jalankan siklus simulasi in Antrean tugas. Each enabled due schedule creates at most one task per WIB date; missed prior days are not backfilled.
3. Tasks with sensitive action requests enter Persetujuan. Approval records manual follow-up only. No real action is executed. Rejection and cancellation are recorded in Riwayat.
4. Server stores local JSON in ai-workforce/.local/state.json (ignored by git); do not enter real customer personal data. Estimated costs are simulated only; pending tasks exceeding limits wait until budget/day permits. No actual spending.

Before live integration: require authenticated admin roles, durable database and concurrency controls, trusted pricing/reservations, scheduler worker with locks/retries, sandbox provider integration, audit controls, production approvals and end-to-end validation. No 24-hour availability claim.
