# BTC Funding Intelligence

## Problem

Perpetual futures users need a simple way to inspect
funding payments and identify when the latest settled
funding rate exceeds their chosen threshold.

## Service

An on-demand BTC funding analysis agent that turns
public Hyperliquid funding records into concise,
timestamped reports.

## Intended clients

- Perpetual futures researchers
- Market analysts
- Risk monitoring applications
- Developers integrating funding data

## Deliverables

- Latest settled hourly BTC funding rate
- Configurable absolute threshold comparison
- Funding payment direction
- Source and UTC timestamps
- Data freshness validation

## Implementation

TypeScript, Node.js, Hyperliquid public API
and the Elyra Agent SDK.

## Future improvements

- Historical funding distribution analysis
- Rolling funding statistics
- Multi-market coverage
- Additional historical risk metrics

Future improvements are not yet implemented.
