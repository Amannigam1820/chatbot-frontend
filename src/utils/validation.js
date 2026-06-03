export function validateLoanForm(form) {
  const errors = {};

  const loanAmount = Number(form.loanAmount);
  if (!form.loanAmount || Number.isNaN(loanAmount) || loanAmount <= 0) {
    errors.loanAmount = 'Enter a valid loan amount greater than 0';
  }

  const monthlyIncome = Number(form.monthlyIncome);
  if (!form.monthlyIncome || Number.isNaN(monthlyIncome) || monthlyIncome <= 0) {
    errors.monthlyIncome = 'Enter a valid monthly income greater than 0';
  }

  const existingEMI = form.existingEMI === '' ? 0 : Number(form.existingEMI);
  if (form.existingEMI !== '' && (Number.isNaN(existingEMI) || existingEMI < 0)) {
    errors.existingEMI = 'Existing EMI must be 0 or a positive number';
  }

  const tenure = Number(form.tenure);
  if (!form.tenure || Number.isNaN(tenure) || !Number.isInteger(tenure) || tenure <= 0) {
    errors.tenure = 'Tenure must be a whole number of months (e.g. 36)';
  } else if (tenure > 360) {
    errors.tenure = 'Tenure cannot exceed 360 months';
  }

  if (!form.employmentType) {
    errors.employmentType = 'Select an employment type';
  }

  if (!form.riskProfile) {
    errors.riskProfile = 'Select a risk profile';
  }

  if (!form.purpose) {
    errors.purpose = 'Select a loan purpose';
  }

  return errors;
}

export function hasValidationErrors(errors) {
  return Object.keys(errors).length > 0;
}
