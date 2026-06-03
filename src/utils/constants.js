export const EMPLOYMENT_OPTIONS = [
  { label: 'Salaried', value: 'salaried' },
  { label: 'Self Employed', value: 'self-employed' },
  { label: 'Business Owner', value: 'business-owner' },
];

export const RISK_OPTIONS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
];

export const PURPOSE_OPTIONS = [
  { label: 'Personal', value: 'general' },
  { label: 'Education', value: 'education' },
  { label: 'Business', value: 'business' },
  { label: 'Medical', value: 'medical' },
  { label: 'Home Renovation', value: 'home-improvement' },
  { label: 'Vehicle', value: 'general' },
];

export const WELCOME_MESSAGE = `👋 Welcome to AI Loan Advisor.

Tell me about your borrowing needs and I'll help compare loan options, estimate EMI costs, and explain repayment tradeoffs.`;

export const INITIAL_FORM = {
  loanAmount: '',
  monthlyIncome: '',
  existingEMI: '',
  tenure: '',
  employmentType: 'salaried',
  riskProfile: 'low',
  purpose: 'general',
};
