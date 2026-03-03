import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ESGReport {
  id: number;
  company_name: string;
  reporting_year: number;
  scope1_tco2e: number;
  scope2_tco2e: number;
  scope3_tco2e?: number;
}

interface EmissionsChartProps {
  report: ESGReport;
}

export default function EmissionsChart({ report }: EmissionsChartProps) {
  const data = [
    {
      name: 'Scope 1',
      emissions: report.scope1_tco2e,
      fill: '#ef4444',
    },
    {
      name: 'Scope 2',
      emissions: report.scope2_tco2e,
      fill: '#f59e0b',
    },
  ];

  if (report.scope3_tco2e && report.scope3_tco2e > 0) {
    data.push({
      name: 'Scope 3',
      emissions: report.scope3_tco2e,
      fill: '#10b981',
    });
  }

  const totalEmissions = data.reduce((sum, item) => sum + item.emissions, 0);

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-700">
          {report.company_name} - {report.reporting_year}
        </h3>
        <p className="text-gray-600">
          Total Emissions: <span className="font-bold">{totalEmissions.toFixed(2)} tCO2e</span>
        </p>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis label={{ value: 'tCO2e', angle: -90, position: 'insideLeft' }} />
          <Tooltip 
            formatter={(value: number) => `${value.toFixed(2)} tCO2e`}
            labelStyle={{ color: '#374151' }}
          />
          <Legend />
          <Bar dataKey="emissions" name="Emissions (tCO2e)" />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="bg-red-50 p-3 rounded">
          <p className="text-xs text-gray-600">Scope 1</p>
          <p className="text-lg font-bold text-red-600">{report.scope1_tco2e.toFixed(2)}</p>
        </div>
        <div className="bg-orange-50 p-3 rounded">
          <p className="text-xs text-gray-600">Scope 2</p>
          <p className="text-lg font-bold text-orange-600">{report.scope2_tco2e.toFixed(2)}</p>
        </div>
        {report.scope3_tco2e && report.scope3_tco2e > 0 && (
          <div className="bg-green-50 p-3 rounded">
            <p className="text-xs text-gray-600">Scope 3</p>
            <p className="text-lg font-bold text-green-600">{report.scope3_tco2e.toFixed(2)}</p>
          </div>
        )}
      </div>
    </div>
  );
}
