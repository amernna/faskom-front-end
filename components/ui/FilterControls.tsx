'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import styles from './FilterControls.module.css';
export default function FilterControls() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [fromDate, setFromDate] = useState(searchParams.get('from') || '');
  const [toDate, setToDate] = useState(searchParams.get('to') || '');

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className={styles.container}>
      <input 
        type="date" 
        value={fromDate} 
        onChange={(e) => setFromDate(e.target.value)} 
        className={styles.dateInput}
      />
      <input 
        type="date" 
        value={toDate} 
        onChange={(e) => setToDate(e.target.value)} 
        className={styles.dateInput}
      />
      <button onClick={handleSearch} className={styles.searchButton}>
        Search
      </button>
    </div>
  );
}