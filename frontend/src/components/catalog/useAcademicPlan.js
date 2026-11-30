import { useState } from 'react';

const initialPlan = { term: '', creditLimit: '', hoursPerCredit: 15, graduationTarget: '', subjects: {} };

export default function useAcademicPlan(studentId) {
  const storageKey = `campus-academic-plan:${studentId}`;
  const [plan, setPlan] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return { ...initialPlan, ...saved };
    } catch {
      return initialPlan;
    }
  });
  const updatePlan = (changes) => {
    const next = { ...plan, ...changes };
    setPlan(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep planning usable in memory. */ }
  };
  return [plan, updatePlan];
}
