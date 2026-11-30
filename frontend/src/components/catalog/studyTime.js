export const studyHistoryKey = (id) => `campus-study-history:${id}`;

export function localStudyDay(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function readStudyHistory(id) {
  try { return JSON.parse(localStorage.getItem(studyHistoryKey(id))) ?? {}; }
  catch { return {}; }
}
