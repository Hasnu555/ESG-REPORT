import type { ESGReport } from './database';

export interface StrategyVariants {
  short: string;
  neutral: string;
  detailed: string;
}

export const generateStrategies = (report: ESGReport): StrategyVariants => {
  const totalEmissions = report.scope1_tco2e + report.scope2_tco2e + (report.scope3_tco2e || 0);
  const hasScope3 = report.scope3_tco2e !== undefined && report.scope3_tco2e > 0;
  
  const short = `${report.company_name} reported ${report.scope1_tco2e.toFixed(1)} tCO2e in Scope 1 and ${report.scope2_tco2e.toFixed(1)} tCO2e in Scope 2 emissions for ${report.reporting_year}. To reduce emissions, prioritize energy efficiency improvements and transition to renewable energy sources. Implement regular monitoring and set reduction targets for the upcoming year.`;
  
  const neutral = `In ${report.reporting_year}, ${report.company_name} recorded total emissions of ${totalEmissions.toFixed(1)} tCO2e${hasScope3 ? `, including ${report.scope3_tco2e?.toFixed(1)} tCO2e from Scope 3 sources` : ''}. The Scope 1 emissions of ${report.scope1_tco2e.toFixed(1)} tCO2e primarily result from direct operations, while Scope 2 emissions of ${report.scope2_tco2e.toFixed(1)} tCO2e stem from purchased energy. To achieve meaningful reductions, we recommend implementing a comprehensive energy audit, transitioning to renewable energy contracts, and optimizing operational processes. ${hasScope3 ? 'For Scope 3 emissions, engage with suppliers to improve their sustainability practices and consider alternative supply chain options.' : ''} Establish quarterly monitoring and reporting mechanisms to track progress against baseline emissions.`;
  
  const detailed = `
## ESG Strategy for ${report.company_name} (${report.reporting_year})

### Current Emissions Profile
- **Scope 1 (Direct Emissions):** ${report.scope1_tco2e.toFixed(1)} tCO2e
- **Scope 2 (Energy Indirect):** ${report.scope2_tco2e.toFixed(1)} tCO2e
${hasScope3 ? `- **Scope 3 (Other Indirect):** ${report.scope3_tco2e?.toFixed(1)} tCO2e` : ''}
- **Total Emissions:** ${totalEmissions.toFixed(1)} tCO2e

### Recommended Actions

**1. Energy Efficiency (Target: 15-20% reduction in 2 years)**
   - Conduct comprehensive energy audit of all facilities
   - Upgrade to LED lighting and smart HVAC systems
   - Implement building management systems for real-time monitoring
   - Optimize production schedules to reduce peak energy demand

**2. Renewable Energy Transition (Target: 50% renewable by ${report.reporting_year + 3})**
   - Procure renewable energy certificates (RECs) for immediate impact
   - Install on-site solar panels where feasible
   - Negotiate green power purchase agreements (PPAs)
   - Consider community solar programs

**3. Operational Improvements (Target: 10% Scope 1 reduction annually)**
   - Switch company fleet to electric or hybrid vehicles
   - Optimize logistics and transportation routes
   - Implement waste heat recovery systems
   - Reduce fugitive emissions through equipment upgrades

${hasScope3 ? `**4. Supply Chain Engagement**
   - Survey suppliers on their emission reduction commitments
   - Prioritize low-carbon suppliers in procurement decisions
   - Collaborate on joint emission reduction initiatives
   - Set supplier sustainability requirements` : ''}

**5. Monitoring & Reporting**
   - Establish monthly emission tracking dashboard
   - Set science-based targets aligned with 1.5°C pathway
   - Obtain third-party verification for annual reports
   - Report progress through CDP and other frameworks

### Investment Requirements
Estimated initial investment: $${(totalEmissions * 50).toFixed(0)} - $${(totalEmissions * 100).toFixed(0)} for comprehensive program implementation.

Expected ROI: 3-5 years through energy savings and operational efficiencies.
`;
  
  return { short, neutral, detailed };
};

// Note for production:
// To integrate with a real LLM API (e.g., OpenAI, Anthropic, Google Gemini):
//
// 1. Install the SDK: npm install openai (or @anthropic-ai/sdk, @google/generative-ai)
// 2. Add API key to .env.local: OPENAI_API_KEY=your_key_here
// 3. Replace the generateStrategies function with an API call:
//
// import OpenAI from 'openai';
// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
//
// export const generateStrategies = async (report: ESGReport): Promise<StrategyVariants> => {
//   const prompt = `Generate three ESG reduction strategies for ${report.company_name}...`;
//   
//   const responses = await Promise.all([
//     openai.chat.completions.create({
//       model: "gpt-4",
//       messages: [{ role: "user", content: prompt + " (short version)" }],
//     }),
//     // ... similar for neutral and detailed
//   ]);
//   
//   return {
//     short: responses[0].choices[0].message.content,
//     neutral: responses[1].choices[0].message.content,
//     detailed: responses[2].choices[0].message.content,
//   };
// };
