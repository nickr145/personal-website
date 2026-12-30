export const NOW = new Date();
export const TODAY = NOW.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
// Issue number = day of the year, so every day is a fresh edition.
export const ISSUE_NO = Math.floor((NOW.getTime() - new Date(NOW.getFullYear(), 0, 0).getTime()) / 86400000);
