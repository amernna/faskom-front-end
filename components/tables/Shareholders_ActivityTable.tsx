"use client";

import { useEffect, useState, useCallback } from 'react';
import TableStyles from './TableStyles.module.css';

interface ShareholderData { 
  investorName: string;
  norek: string;
  fromShares: number;
  toShares: number;
  difference: number;
  outstandingPercent: number;
  freeFloatPercent: number;
  percentage: number; 
}

export default function Shareholders_ActivityTable() {
  const [data, setData] = useState<ShareholderData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [fromDateInput, setFromDateInput] = useState('');
  const [toDateInput, setToDateInput] = useState('');

  const [queryParams, setQueryParams] = useState({
    fromDate: '',
    toDate: ''
  });

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: 'shareholder',
        limit: '10',
        pageNumber: String(page),
        tanggal1: queryParams.fromDate,
        tanggal2: queryParams.toDate,
      });
      const response = await fetch(`http://localhost:8080/api/investor-analysis?${params.toString()}`);
      if (!response.ok) throw new Error('Gagal mengambil data shareholders.');

      const result = await response.json();

      setData(result.shareholders || []);
      setFromDateInput(result.fromDate || '');
      setToDateInput(result.toDate || '');
      setQueryParams({ fromDate: result.fromDate || '', toDate: result.toDate || '' });

      const apiTotalPages = result.pagination?.totalPagesShareholders || 1;
      setTotalPages(apiTotalPages);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [page, queryParams]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = () => {
    setPage(1);
    setQueryParams({
      fromDate: fromDateInput,
      toDate: toDateInput
    });
  };

  const getChangeStyle = (difference: number) => {
    if (difference > 0) return TableStyles.increase;
    if (difference < 0) return TableStyles.decrease;
    return TableStyles.zeroChange;
  };

  if (isLoading) return <p>Memuat data pemegang saham...</p>;
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;

  return (
    <div className={TableStyles.tableContainer}>
      <div className={TableStyles.tableHeader}>
        <h2 className={TableStyles.title}>Shareholders Activities</h2>
        <div className={TableStyles.filters}>
          <input
            type="date"
            className={TableStyles.input}
            value={fromDateInput}
            onChange={(e) => setFromDateInput(e.target.value)}
          />
          <input
            type="date"
            className={TableStyles.input}
            value={toDateInput}
            onChange={(e) => setToDateInput(e.target.value)}
          />
          <button className={TableStyles.searchButton} onClick={handleSearch}>
            Search
          </button>
        </div>
      </div>

      <table className={TableStyles.table}>
        <thead>
          <tr>
            <th>Name of Shareholders</th>
            <th className={TableStyles.rightAlign}>From Shares</th>
            <th className={TableStyles.rightAlign}>To Shares</th>
            <th className={TableStyles.rightAlign}>Difference Share</th>
            <th className={TableStyles.rightAlign}>Outstanding Share</th>
            <th className={TableStyles.rightAlign}>Free Float</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center' }}>Tidak ada data</td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={index}>
                <td>
                  <div className={TableStyles.nameGroup}>
                    <span className={TableStyles.mainName}>{item.investorName}</span>
                    <span className={TableStyles.subText}>{item.norek}</span>
                  </div>
                </td>
                <td className={TableStyles.rightAlign}>{item.fromShares.toLocaleString('id-ID')}</td>
                <td className={TableStyles.rightAlign}>{item.toShares.toLocaleString('id-ID')}</td>
                <td className={TableStyles.rightAlign}>
                  <div className={`${TableStyles.changeCell} ${getChangeStyle(item.difference)}`}>
                    <span>{item.percentage > 0 ? '+' : ''}{item.percentage.toFixed(2)}%</span>
                    <span>{item.difference.toLocaleString('id-ID')}</span>
                  </div>
                </td>
                <td className={TableStyles.rightAlign}>{item.outstandingPercent.toFixed(2)}%</td>
                <td className={TableStyles.rightAlign}>{item.freeFloatPercent.toFixed(2)}%</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className={TableStyles.pagination}>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
          &lt;
        </button>
        <span>Page {page} of {totalPages}</span>
        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
          &gt;
        </button>
      </div>
    </div>
  );
}
