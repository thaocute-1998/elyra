# Validation Results

Date: 2027-01-03
Project: elyra
Agent ID: 475
Service: BTC settled funding analysis

## Automated tests

| Test | Result |
|---|---|
| Default threshold | PASS |
| Client override | PASS |
| Unsupported assets | PASS |
| Invalid thresholds | PASS |
| Latest record in unsorted data | PASS |
| Positive funding alert | PASS |
| Negative funding alert | PASS |
| Threshold boundary | PASS |
| Zero funding | PASS |
| Empty data | PASS |
| Stale data | PASS |
| Future timestamp | PASS |
| Malformed rates | PASS |
| Wrong asset | PASS |
| HTTP 429 handling | PASS |

Total: 15/15 passed.

## TypeScript validation

Result: PASS

Command:

    tsc --noEmit --module nodenext --moduleResolution nodenext --target es2022 --skipLibCheck *.ts

## Test environment

Tests were executed using:

    node --import tsx test.ts

API responses were mocked to provide reproducible
and deterministic validation.

## Live validation

Hyperliquid live API: Not verified in this test.
Elyra relay connection: Pending verification.
Builder dashboard test job: Pending.

These results do not represent paid client jobs,
trading performance or on-chain delivery.
