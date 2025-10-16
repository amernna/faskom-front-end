"use client";

import { useState, useEffect, useCallback } from 'react';
import TableStyles from './TableStyles.module.css';

interface InvestorData {
  id: number;
  tanggal: string;
  nama: string;
  sid: string;
  norek: string;
  jumlah: number;
}

interface HomeInvestorTableProps {
  searchTerm: string;
  onDelete?: (id: number) => void;
}

export default function HomeInvestorTable({ searchTerm, onDelete }: HomeInvestorTableProps) {
  const [data, setData] = useState<InvestorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost:8080/api/investor-data?page=${page}&limit=15&search=${searchTerm}`);
      if (!response.ok) throw new Error('Gagal mengambil data dari server');
      const result = await response.json();
      setData(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm]);

  useEffect(() => {
    setPage(1); 
  }, [searchTerm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  
  const handleDeleteClick = async (id: number) => {
    if (!onDelete) return;
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
    try {
      await onDelete(id);
      fetchData(); 
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <p>Memuat data tabel...</p>;
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;

  return (
    <div>
      <table className={TableStyles.table}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Name</th>
            <th>SID Number</th>
            <th>Total</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? data.map((item) => (
            <tr key={item.id}>
              <td>{new Date(item.tanggal).toLocaleDateString('id-ID')}</td>
              <td>
                <div className={TableStyles.nameGroup}>
                  <span className={TableStyles.mainName}>{item.nama}</span>
                  <span className={TableStyles.subText}>{item.norek}</span>
                </div>
              </td>
              <td>{item.sid}</td>
              <td className={TableStyles.rightAlign}>{item.jumlah.toLocaleString('id-ID')}</td>
              <td>
                {onDelete && (
                  <button
                    className={TableStyles.deleteButton}
                    onClick={() => handleDeleteClick(item.id)}
                  >
                    Hapus
                  </button>
                )}
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center' }}>No data found.</td>
            </tr>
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
