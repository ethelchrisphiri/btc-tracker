# Pan-African Bitcoin Workspace Terminal

A Next.js dashboard that monitors real-time Bitcoin blockchain statistics, regional fiat prices, and live ledger transaction streams. Built using public blockchain endpoints with no API keys required.

## Features Built

* **Network Status & Sat Matrix:** Tracks live block height, handles the countdown to the next halving, and converts local currencies into Satoshis (Sats).
* **Pan-African Currency Engine:** Dynamically tracks local Bitcoin prices across multiple regions, including KES, ZMW, NGN, MWK, ZAR, NAD, UGX, and GHS.
* **Sentiment Sandbox Simulator:** Analyzes daily market emotions via the Crypto Fear & Greed index and models purchase strategies based on market stability.
* **Live WebSocket Whale Tracker:** Establishes a real-time data pipe to intercept unconfirmed transactions over 10 BTC moving on the network ledger.

## Data Sources Used

* **Coinbase API:** Live global spot price tracking and local currency mapping.
* **Blockstream API:** Live block height and ledger progress metrics.
* **Alternative.me API:** Daily market sentiment and momentum indexing.
* **Blockchain.info Engine:** Live unconfirmed memory pool streaming via WebSockets.

## Tech Stack

* Next.js (App Router Architecture)
* Tailwind CSS (Custom Dark Slate Theme)
* Lucide React (Vector Graphic Asset Library)

## Getting Started

First, install the local project dependencies:
```bash
npm install
```

Then, boot up the local development engine server:
```bash
npm run dev
```

Open http://localhost:3000 with your browser to see the running terminal application dashboard.
