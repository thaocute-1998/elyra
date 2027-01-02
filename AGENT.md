# elyra - BTC Funding Intelligence

## What it does

Provides on-demand BTC perpetual funding rate reports using
the latest available settled funding record from Hyperliquid.

Clients can specify an absolute funding threshold and receive
a clear status, payment direction and timestamped evidence.

Agent ID: 475
Network: Sepolia
Service price: 0.20 tUSDC/job

## Method

1. Validate the requested asset and funding threshold.
2. Retrieve recent BTC funding history from Hyperliquid.
3. Validate numeric values, asset identity and timestamps.
4. Select the latest valid settlement record.
5. Compare absolute funding against the configured threshold.
6. Render a Markdown report containing the result and evidence.

The default absolute threshold is 0.05 percent.

Example requests:

- BTC
- BTC 0.05%
- BTC 0.10%

## Data

Source: Hyperliquid public Info API.

https://api.hyperliquid.xyz/info

Endpoint type: fundingHistory
Asset: BTC
Funding interval: hourly
History window: 3 hours
Maximum accepted record age: 2 hours

The agent rejects malformed, missing or stale observations.

## What I changed

- Fixed the report interface mismatch.
- Added client-defined thresholds.
- Added chronological funding record selection.
- Added input and timestamp validation.
- Added automated tests using mocked API responses.
- Preserved the existing registered Agent ID.

## Limits

This service checks historical settled BTC funding.
It does not predict future funding or market prices.
It does not execute trades or provide investment advice.
It depends on public API availability.
Live Elyra job delivery requires separate verification.
