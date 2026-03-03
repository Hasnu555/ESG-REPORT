import { NextApiRequest, NextApiResponse } from 'next';
import { saveStrategySelection, getStrategySelection, type StrategySelection } from '@/lib/database';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const selection: StrategySelection = req.body;
      
      if (!selection.report_id || !selection.variant || !selection.strategy_text) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const id = saveStrategySelection(selection);
      return res.status(201).json({ id, success: true });
    } catch (error) {
      console.error('Error saving strategy selection:', error);
      return res.status(500).json({ error: 'Failed to save strategy selection' });
    }
  } else if (req.method === 'GET') {
    try {
      const { reportId } = req.query;
      
      if (!reportId) {
        return res.status(400).json({ error: 'Report ID is required' });
      }
      
      const selection = getStrategySelection(Number(reportId));
      return res.status(200).json(selection);
    } catch (error) {
      console.error('Error fetching strategy selection:', error);
      return res.status(500).json({ error: 'Failed to fetch strategy selection' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
