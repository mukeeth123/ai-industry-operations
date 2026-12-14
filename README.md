# Industrial Intelligence

**Manufacturing Operations & Downtime Intelligence**

An interactive, standalone frontend SaaS demonstration showing how an intelligence layer built on top of an existing industrial data platform helps manufacturing operations teams identify equipment abnormalities, investigate downtime incidents, prioritise maintenance, improve production throughput, and evaluate business value in USD.

> **Demo Notice:** This is a **static, fully interactive frontend demonstration** powered exclusively by simulated industrial datasets and deterministic local logic. It contains no backend, no live PLC/SCADA connections, no real sensor feeds, and no external API integrations. All production, downtime, and financial figures (USD) are illustrative.

---

## Features & Modules

1. **Operations Overview**: Executive manufacturing dashboard displaying fleet health distribution, machine availability (`89.2%`), unplanned downtime (`12.5 hours`), production throughput (`850 units/hour`), estimated production loss (`$2,006`), downtime trends, and a dynamic Operational Intelligence Summary.
2. **Equipment Intelligence**: Asset-level behaviour comparison across all six simulated machines (`CNC Machine M-01`, `Hydraulic Press M-02`, `Conveyor System M-03`, `Industrial Motor M-04`, `Packaging Machine M-05`, `Air Compressor M-06`), comparing current readings against historical baselines and operating thresholds.
3. **Anomaly Detection**: Two-tier simulated rule-based and statistical detection engine supporting **Level 1 (Threshold-Based)** and **Level 2 (Behaviour-Based)** detection with live-configurable thresholds.
4. **Downtime Investigation**: Primary incident investigation module with overview KPIs (MTBF, MTTR, total/scheduled/unplanned downtime, USD loss), pre-stoppage telemetry charts, chronological incident timelines, and separated Observed Evidence, Potential Contributing Factors, and Recommended Inspections.
5. **Maintenance Intelligence**: Prioritised maintenance recommendations generated dynamically from simulated conditions with interactive workflow actions (`Mark Reviewed`, `Schedule Maintenance`, `Resolve Recommendation`, `View Machine`).
6. **Production Analytics**: Target vs actual throughput, downtime-to-output correlation, machine-wise contribution and USD loss charts, an illustrative throughput improvement scenario (`850 → 930 units/hour`), Labour & Inspection Workflow Optimisation, and an interactive USD ROI Calculator.
7. **Simulation Centre**: Real-time interactive sensor sliders (temperature, vibration, pressure, operating speed, cycle runtime) and eight deterministic operating scenarios that immediately propagate across every module.
8. **AI Downtime Investigation Assistant**: Structured 8-step diagnostic workflow and guided inquiry interface backed by local predefined reasoning and live simulation state.
9. **Integration Architecture**: Proposed layered read-only reference architecture and deployment options (REST API, MQTT, Python analytics, containerised, edge, cloud, and hybrid).

---

## Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS**
- **Recharts**
- **Lucide React**
- React Hooks + Context API + centralised deterministic simulation engine

---

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

---

## Recommended 5–7 Minute Customer Demonstration Flow

1. Start on **Operations Overview** to review plant availability (`89.2%`), unplanned downtime (`12.5 hours`), throughput (`850 units/hour`), and estimated loss (`$2,006`).
2. Click **Industrial Motor M-04** to open **Equipment Intelligence** and compare current readings (`82°C`, `5.8 mm/s`, `1,280 RPM`) against historical baseline (`65°C`, `3.0 mm/s`, `1,500 RPM`).
3. Open **Simulation Centre**, adjust **Temperature** and **Vibration** sliders or apply a scenario, and observe live status/metric updates.
4. Visit **Anomaly Detection** to show **Level 2 Behaviour-Based** detection identifying combined multi-parameter drift before hard limits are breached.
5. Open **Downtime Investigation** (`INC-01` / `INC-02`) to walk through pre-stoppage trends, the chronological timeline, and separated evidence vs potential contributing factors.
6. Review **Maintenance Intelligence** recommendations and **Production Analytics** (throughput uplift, labour optimisation, and the USD ROI calculator).
7. Conclude on **Integration Architecture** to illustrate read-only deployment on top of an existing industrial data platform.
