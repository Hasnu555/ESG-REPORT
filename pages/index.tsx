import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import EmissionsChart from '@/components/EmissionsChart';
import StrategyGenerator from '@/components/StrategyGenerator';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface ESGFormData {
  id?: number;
  company_name: string;
  reporting_year: number | string;
  scope1_tco2e: number | string;
  scope2_tco2e: number | string;
  scope3_tco2e?: number | string;
  energy_consumption_kwh?: number | string;
  notes?: string;
}

interface ESGReport extends ESGFormData {
  id: number;
  reporting_year: number;
  scope1_tco2e: number;
  scope2_tco2e: number;
  scope3_tco2e?: number;
  energy_consumption_kwh?: number;
}

export default function Home() {
  const [formData, setFormData] = useState<ESGFormData>({
    company_name: '',
    reporting_year: new Date().getFullYear(),
    scope1_tco2e: '',
    scope2_tco2e: '',
    scope3_tco2e: '',
    energy_consumption_kwh: '',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedReport, setSavedReport] = useState<ESGReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchLatestReport();
  }, []);

  const fetchLatestReport = async () => {
    try {
      const response = await fetch('/api/reports');
      if (response.ok) {
        const data = await response.json();
        if (data) {
          setFormData(data);
          setSavedReport(data);
        }
      }
    } catch (error) {
      console.error('Error fetching report:', error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.company_name.trim()) {
      newErrors.company_name = 'Company name is required';
    }

    if (!formData.reporting_year) {
      newErrors.reporting_year = 'Reporting year is required';
    } else if (isNaN(Number(formData.reporting_year))) {
      newErrors.reporting_year = 'Reporting year must be a valid number';
    } else if (Number(formData.reporting_year) < 1900 || Number(formData.reporting_year) > 2100) {
      newErrors.reporting_year = 'Reporting year must be between 1900 and 2100';
    }

    if (formData.scope1_tco2e === '' || formData.scope1_tco2e === undefined) {
      newErrors.scope1_tco2e = 'Scope 1 emissions is required';
    } else if (isNaN(Number(formData.scope1_tco2e))) {
      newErrors.scope1_tco2e = 'Scope 1 emissions must be a valid number';
    } else if (Number(formData.scope1_tco2e) < 0) {
      newErrors.scope1_tco2e = 'Scope 1 emissions cannot be negative';
    }

    if (formData.scope2_tco2e === '' || formData.scope2_tco2e === undefined) {
      newErrors.scope2_tco2e = 'Scope 2 emissions is required';
    } else if (isNaN(Number(formData.scope2_tco2e))) {
      newErrors.scope2_tco2e = 'Scope 2 emissions must be a valid number';
    } else if (Number(formData.scope2_tco2e) < 0) {
      newErrors.scope2_tco2e = 'Scope 2 emissions cannot be negative';
    }

    if (formData.scope3_tco2e && isNaN(Number(formData.scope3_tco2e))) {
      newErrors.scope3_tco2e = 'Scope 3 emissions must be a valid number';
    } else if (formData.scope3_tco2e && Number(formData.scope3_tco2e) < 0) {
      newErrors.scope3_tco2e = 'Scope 3 emissions cannot be negative';
    }

    if (formData.energy_consumption_kwh && isNaN(Number(formData.energy_consumption_kwh))) {
      newErrors.energy_consumption_kwh = 'Energy consumption must be a valid number';
    } else if (formData.energy_consumption_kwh && Number(formData.energy_consumption_kwh) < 0) {
      newErrors.energy_consumption_kwh = 'Energy consumption cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setMessage({ type: 'error', text: 'Please fix the errors in the form' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const reportData = {
        ...formData,
        reporting_year: Number(formData.reporting_year),
        scope1_tco2e: Number(formData.scope1_tco2e),
        scope2_tco2e: Number(formData.scope2_tco2e),
        scope3_tco2e: formData.scope3_tco2e ? Number(formData.scope3_tco2e) : undefined,
        energy_consumption_kwh: formData.energy_consumption_kwh ? Number(formData.energy_consumption_kwh) : undefined,
      };

      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData),
      });

      if (!response.ok) {
        throw new Error('Failed to save report');
      }

      const result = await response.json();
      setMessage({ type: 'success', text: 'Report saved successfully!' });
      
      // Fetch the updated report
      await fetchLatestReport();
    } catch (error) {
      console.error('Error saving report:', error);
      setMessage({ type: 'error', text: 'Failed to save report. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const downloadReport = async () => {
    if (!reportRef.current) return;
    
    setLoading(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      pdf.setFontSize(20);
      pdf.text('ESG Report', pageWidth / 2, 20, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.text(`Company: ${savedReport?.company_name}`, 20, 35);
      pdf.text(`Reporting Year: ${savedReport?.reporting_year}`, 20, 45);
      
      pdf.setFontSize(14);
      pdf.text('Emissions Data', 20, 60);
      pdf.setFontSize(10);
      pdf.text(`Scope 1: ${savedReport?.scope1_tco2e} tCO2e`, 20, 70);
      pdf.text(`Scope 2: ${savedReport?.scope2_tco2e} tCO2e`, 20, 77);
      if (savedReport?.scope3_tco2e) {
        pdf.text(`Scope 3: ${savedReport.scope3_tco2e} tCO2e`, 20, 84);
      }
      
      if (chartRef.current) {
        const canvas = await html2canvas(chartRef.current);
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 20, 95, 170, 80);
      }
      
      const strategySelection = await fetch(`/api/strategy-selection?reportId=${savedReport?.id}`);
      if (strategySelection.ok) {
        const strategy = await strategySelection.json();
        if (strategy) {
          pdf.addPage();
          pdf.setFontSize(14);
          pdf.text('Selected Strategy', 20, 20);
          pdf.setFontSize(10);
          
          const lines = pdf.splitTextToSize(strategy.strategy_text, pageWidth - 40);
          pdf.text(lines, 20, 35);
        }
      }
      
      pdf.save(`ESG_Report_${savedReport?.company_name}_${savedReport?.reporting_year}.pdf`);
      setMessage({ type: 'success', text: 'Report downloaded successfully!' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      setMessage({ type: 'error', text: 'Failed to generate PDF' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Mini ESG Report</title>
        <meta name="description" content="ESG Reporting Dashboard" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <main className="min-h-screen p-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto" ref={reportRef}>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Mini ESG Report Pipeline</h1>
          
          {message && (
            <div className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {message.text}
            </div>
          )}
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Data Entry Form */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-700 mb-4">Data Entry</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    id="company_name"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.company_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.company_name && (
                    <p className="text-red-500 text-sm mt-1">{errors.company_name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reporting_year" className="block text-sm font-medium text-gray-700 mb-1">
                    Reporting Year *
                  </label>
                  <input
                    type="number"
                    id="reporting_year"
                    name="reporting_year"
                    min="1900"
                    max="2100"
                    value={formData.reporting_year}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.reporting_year ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.reporting_year && (
                    <p className="text-red-500 text-sm mt-1">{errors.reporting_year}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="scope1_tco2e" className="block text-sm font-medium text-gray-700 mb-1">
                    Scope 1 Emissions (tCO2e) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="scope1_tco2e"
                    name="scope1_tco2e"
                    value={formData.scope1_tco2e}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.scope1_tco2e ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.scope1_tco2e && (
                    <p className="text-red-500 text-sm mt-1">{errors.scope1_tco2e}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="scope2_tco2e" className="block text-sm font-medium text-gray-700 mb-1">
                    Scope 2 Emissions (tCO2e) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="scope2_tco2e"
                    name="scope2_tco2e"
                    value={formData.scope2_tco2e}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.scope2_tco2e ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.scope2_tco2e && (
                    <p className="text-red-500 text-sm mt-1">{errors.scope2_tco2e}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="scope3_tco2e" className="block text-sm font-medium text-gray-700 mb-1">
                    Scope 3 Emissions (tCO2e)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="scope3_tco2e"
                    name="scope3_tco2e"
                    value={formData.scope3_tco2e}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.scope3_tco2e ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.scope3_tco2e && (
                    <p className="text-red-500 text-sm mt-1">{errors.scope3_tco2e}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="energy_consumption_kwh" className="block text-sm font-medium text-gray-700 mb-1">
                    Energy Consumption (kWh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="energy_consumption_kwh"
                    name="energy_consumption_kwh"
                    value={formData.energy_consumption_kwh}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.energy_consumption_kwh ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.energy_consumption_kwh && (
                    <p className="text-red-500 text-sm mt-1">{errors.energy_consumption_kwh}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200 disabled:bg-gray-400"
                >
                  {loading ? 'Saving...' : 'Save Report'}
                </button>
              </form>
            </div>

            {/* Visualization */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-700 mb-4">Emissions Visualization</h2>
              
              {savedReport ? (
                <div ref={chartRef}>
                  <EmissionsChart report={savedReport} />
                </div>
              ) : (
                <div className="flex items-center justify-center h-64 text-gray-400">
                  No data available. Please save a report first.
                </div>
              )}
            </div>
          </div>

          {/* Strategy Generation */}
          {savedReport && (
            <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
              <StrategyGenerator report={savedReport} />
            </div>
          )}

          {/* Download Button */}
          {savedReport && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={downloadReport}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-md transition duration-200 disabled:bg-gray-400"
              >
                {loading ? 'Generating PDF...' : 'Download Report (PDF)'}
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
