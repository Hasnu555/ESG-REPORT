import { useState, useEffect } from 'react';

interface ESGReport {
  id: number;
  company_name: string;
  reporting_year: number;
  scope1_tco2e: number;
  scope2_tco2e: number;
  scope3_tco2e?: number;
}

interface StrategyVariants {
  short: string;
  neutral: string;
  detailed: string;
}

interface StrategyGeneratorProps {
  report: ESGReport;
}

export default function StrategyGenerator({ report }: StrategyGeneratorProps) {
  const [strategies, setStrategies] = useState<StrategyVariants | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<'short' | 'neutral' | 'detailed' | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchSavedSelection();
  }, [report.id]);

  const fetchSavedSelection = async () => {
    try {
      const response = await fetch(`/api/strategy-selection?reportId=${report.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data) {
          setSelectedVariant(data.variant);
        }
      }
    } catch (error) {
      console.error('Error fetching saved selection:', error);
    }
  };

  const handleGenerateStrategies = async () => {
    setLoading(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/generate-strategies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId: report.id }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate strategies');
      }

      const data = await response.json();
      setStrategies(data);
      setMessage({ type: 'success', text: 'Strategies generated successfully!' });
    } catch (error) {
      console.error('Error generating strategies:', error);
      setMessage({ type: 'error', text: 'Failed to generate strategies' });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectVariant = async (variant: 'short' | 'neutral' | 'detailed') => {
    if (!strategies) return;

    try {
      const response = await fetch('/api/strategy-selection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          report_id: report.id,
          variant,
          strategy_text: strategies[variant],
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save selection');
      }

      setSelectedVariant(variant);
      setMessage({ type: 'success', text: 'Strategy selection saved!' });
    } catch (error) {
      console.error('Error saving selection:', error);
      setMessage({ type: 'error', text: 'Failed to save strategy selection' });
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-700 mb-4">Strategy Generation</h2>
      
      {message && (
        <div className={`mb-4 p-3 rounded-lg ${
          message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      <button
        onClick={handleGenerateStrategies}
        disabled={loading}
        className="mb-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-6 rounded-md transition duration-200 disabled:bg-gray-400"
      >
        {loading ? 'Generating...' : 'Generate Strategy Variants'}
      </button>

      {strategies && (
        <div className="space-y-6">
          {/* Short Variant */}
          <div className={`border-2 rounded-lg p-4 transition duration-200 ${
            selectedVariant === 'short' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'
          }`}>
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold text-gray-700">Short Version</h3>
              <button
                onClick={() => handleSelectVariant('short')}
                className={`px-4 py-1 rounded-md font-medium transition duration-200 ${
                  selectedVariant === 'short'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {selectedVariant === 'short' ? 'Selected' : 'Select'}
              </button>
            </div>
            <p className="text-gray-600 text-sm">(2-4 sentences)</p>
            <p className="mt-3 text-gray-700 whitespace-pre-wrap">{strategies.short}</p>
          </div>

          {/* Neutral Variant */}
          <div className={`border-2 rounded-lg p-4 transition duration-200 ${
            selectedVariant === 'neutral' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'
          }`}>
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold text-gray-700">Neutral Version</h3>
              <button
                onClick={() => handleSelectVariant('neutral')}
                className={`px-4 py-1 rounded-md font-medium transition duration-200 ${
                  selectedVariant === 'neutral'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {selectedVariant === 'neutral' ? 'Selected' : 'Select'}
              </button>
            </div>
            <p className="text-gray-600 text-sm">(5-8 sentences)</p>
            <p className="mt-3 text-gray-700 whitespace-pre-wrap">{strategies.neutral}</p>
          </div>

          {/* Detailed Variant */}
          <div className={`border-2 rounded-lg p-4 transition duration-200 ${
            selectedVariant === 'detailed' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'
          }`}>
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold text-gray-700">Detailed Version</h3>
              <button
                onClick={() => handleSelectVariant('detailed')}
                className={`px-4 py-1 rounded-md font-medium transition duration-200 ${
                  selectedVariant === 'detailed'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {selectedVariant === 'detailed' ? 'Selected' : 'Select'}
              </button>
            </div>
            <p className="text-gray-600 text-sm">(Structured with measures)</p>
            <div className="mt-3 text-gray-700 whitespace-pre-wrap prose prose-sm max-w-none">
              {strategies.detailed}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
