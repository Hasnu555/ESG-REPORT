import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const reportsFile = path.join(dataDir, 'reports.json');
const selectionsFile = path.join(dataDir, 'selections.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize files if they don't exist
if (!fs.existsSync(reportsFile)) {
  fs.writeFileSync(reportsFile, JSON.stringify([], null, 2));
}

if (!fs.existsSync(selectionsFile)) {
  fs.writeFileSync(selectionsFile, JSON.stringify([], null, 2));
}

export interface ESGReport {
  id?: number;
  company_name: string;
  reporting_year: number;
  scope1_tco2e: number;
  scope2_tco2e: number;
  scope3_tco2e?: number;
  energy_consumption_kwh?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface StrategySelection {
  id?: number;
  report_id: number;
  variant: 'short' | 'neutral' | 'detailed';
  strategy_text: string;
  created_at?: string;
}

const readReports = (): ESGReport[] => {
  const data = fs.readFileSync(reportsFile, 'utf-8');
  return JSON.parse(data);
};

const writeReports = (reports: ESGReport[]): void => {
  fs.writeFileSync(reportsFile, JSON.stringify(reports, null, 2));
};

const readSelections = (): StrategySelection[] => {
  const data = fs.readFileSync(selectionsFile, 'utf-8');
  return JSON.parse(data);
};

const writeSelections = (selections: StrategySelection[]): void => {
  fs.writeFileSync(selectionsFile, JSON.stringify(selections, null, 2));
};

export const saveReport = (report: ESGReport): number => {
  const reports = readReports();
  const newId = reports.length > 0 ? Math.max(...reports.map(r => r.id || 0)) + 1 : 1;
  
  const newReport: ESGReport = {
    ...report,
    id: newId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  
  reports.push(newReport);
  writeReports(reports);
  
  return newId;
};

export const updateReport = (id: number, report: ESGReport): void => {
  const reports = readReports();
  const index = reports.findIndex(r => r.id === id);
  
  if (index !== -1) {
    reports[index] = {
      ...report,
      id,
      created_at: reports[index].created_at,
      updated_at: new Date().toISOString(),
    };
    writeReports(reports);
  }
};

export const getLatestReport = (): ESGReport | null => {
  const reports = readReports();
  if (reports.length === 0) return null;
  
  return reports[reports.length - 1];
};

export const getReportById = (id: number): ESGReport | null => {
  const reports = readReports();
  return reports.find(r => r.id === id) || null;
};

export const saveStrategySelection = (selection: StrategySelection): number => {
  const selections = readSelections();
  
  // Remove previous selections for this report
  const filtered = selections.filter(s => s.report_id !== selection.report_id);
  
  const newId = selections.length > 0 ? Math.max(...selections.map(s => s.id || 0)) + 1 : 1;
  
  const newSelection: StrategySelection = {
    ...selection,
    id: newId,
    created_at: new Date().toISOString(),
  };
  
  filtered.push(newSelection);
  writeSelections(filtered);
  
  return newId;
};

export const getStrategySelection = (reportId: number): StrategySelection | null => {
  const selections = readSelections();
  const filtered = selections.filter(s => s.report_id === reportId);
  
  if (filtered.length === 0) return null;
  
  return filtered[filtered.length - 1];
};
