import { NextApiRequest, NextApiResponse } from 'next';
import { saveReport, updateReport, getLatestReport, type ESGReport } from '@/lib/database';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const report: ESGReport = req.body;
      
      if (!report.company_name || !report.reporting_year || 
          report.scope1_tco2e === undefined || report.scope2_tco2e === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      if (isNaN(report.reporting_year) || isNaN(report.scope1_tco2e) || isNaN(report.scope2_tco2e)) {
        return res.status(400).json({ error: 'Invalid number format' });
      }
      
      if (report.scope1_tco2e < 0 || report.scope2_tco2e < 0) {
        return res.status(400).json({ error: 'Emissions values cannot be negative' });
      }
      
      if (report.scope3_tco2e !== undefined && report.scope3_tco2e < 0) {
        return res.status(400).json({ error: 'Scope 3 emissions cannot be negative' });
      }
      
      if (report.energy_consumption_kwh !== undefined && report.energy_consumption_kwh < 0) {
        return res.status(400).json({ error: 'Energy consumption cannot be negative' });
      }
      
      const id = saveReport(report);
      return res.status(201).json({ id, success: true });
    } catch (error) {
      console.error('Error saving report:', error);
      return res.status(500).json({ error: 'Failed to save report' });
    }
  } else if (req.method === 'GET') {
    try {
      const report = getLatestReport();
      return res.status(200).json(report);
    } catch (error) {
      console.error('Error fetching report:', error);
      return res.status(500).json({ error: 'Failed to fetch report' });
    }
  } else if (req.method === 'PUT') {
    try {
      const { id, ...report } = req.body;
      
      if (!id) {
        return res.status(400).json({ error: 'Report ID is required' });
      }
      
      updateReport(id, report as ESGReport);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Error updating report:', error);
      return res.status(500).json({ error: 'Failed to update report' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
