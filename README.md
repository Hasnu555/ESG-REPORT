# Mini ESG Report Pipeline

Full-stack ESG reporting application with data entry, visualization, AI strategy generation, and PDF export.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features
**Data Entry & Storage** - Form with validation, persistent JSON storage  
**Visualization** - Interactive Recharts bar chart for emissions data  
**Strategy Generation** - Three AI-powered variants (Short, Neutral, Detailed)  
**Strategy Selection** - Save and persist user's preferred strategy  
**PDF Export** - Download report with chart and selected strategy

## Tech Stack

Next.js 14 • React 18 • TypeScript • Tailwind CSS • Recharts • jsPDF

## Strategy Generation

### Current Implementation
Uses **mock/template-based generation** (no API key needed):
- Works immediately without configuration
- Generates realistic strategies using actual emission data
- Three variants with different lengths and detail levels
- Free and demonstrable for reviewers

### Production Integration
To connect real LLM API, replace function in `lib/strategy-generator.ts`:

**OpenAI Example:**
```typescript
import OpenAI from 'openai';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const generateStrategies = async (report: ESGReport) => {
  const prompt = `ESG strategy for ${report.company_name}. 
    Scope 1: ${report.scope1_tco2e} tCO2e, Scope 2: ${report.scope2_tco2e} tCO2e`;
  
  const [short, neutral, detailed] = await Promise.all([
    openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt + " SHORT version" }]
    }),
    // ... similar for neutral and detailed
  ]);
  
  return { short: short.choices[0].message.content, ... };
};
```

**Also supports:** Anthropic Claude, Google Gemini  
**Setup:** `npm install openai` + add `OPENAI_API_KEY` to `.env.local`

## Data Storage

JSON files in `data/` directory (auto-created):
- `reports.json` - ESG reports
- `selections.json` - Strategy selections

## Project Structure

```
├── components/        # EmissionsChart, StrategyGenerator
├── lib/              # database.ts, strategy-generator.ts
├── pages/api/        # reports, generate-strategies, strategy-selection
└── pages/index.tsx   # Main application
```