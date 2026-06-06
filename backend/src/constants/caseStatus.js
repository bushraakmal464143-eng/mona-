const CASE_STATUSES = [
  'Pending Review',
  'Doctor Reviewing',
  'Referred',
  'Follow-up',
  'Closed',
];

const DEFAULT_CASE_STATUS = 'Pending Review';

function isValidCaseStatus(status) {
  return CASE_STATUSES.includes(status);
}

module.exports = {
  CASE_STATUSES,
  DEFAULT_CASE_STATUS,
  isValidCaseStatus,
};
