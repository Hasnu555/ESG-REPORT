import { NextApiRequest, NextApiResponse } from 'next';
import { getReportById } from '@/lib/database';
import { generateStrategies } from '@/lib/strategy-generator';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const { reportId } = req.body;
      
      if (!reportId) {
        return res.status(400).json({ error: 'Report ID is required' });
      }
      
      const report = getReportById(reportId);
      
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }
      
      const strategies = generateStrategies(report);
      
      return res.status(200).json(strategies);
    } catch (error) {
      console.error('Error generating strategies:', error);
      return res.status(500).json({ error: 'Failed to generate strategies' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
