"use client";

import { useState } from 'react';
import HomeInvestorTable from "@/components/tables/Home_InvestorTable";
import UploadModal from '@/components/ui/UploadModal';
import styles from '@/components/tables/TableStyles.module.css';
import { Search, Upload, Trash2 } from 'lucide-react';

export default function InvestorDataPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [deleteDate, setDeleteDate] = useState('');

  // Trigger search on Enter
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      setSearchTerm(inputValue);
    }
  };

  // Upload modal success handler
  const handleUploadSuccess = () => {
    setIsModalOpen(false);
    setSearchTerm(inputValue); // refetch tabel setelah upload
  };

  // Hapus investor per ID
  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus data ini?")) return;

    try {
      const res = await fetch(`http://localhost:8080/api/investor-data/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Gagal menghapus data');
      alert('Data berhasil dihapus');
      setSearchTerm(prev => prev); // trigger fetch ulang tabel
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Hapus investor per tanggal
  const handleDeleteByDate = async () => {
    if (!deleteDate) {
      alert("Pilih tanggal terlebih dahulu!");
      return;
    }

    if (!confirm(`Apakah Anda yakin ingin menghapus semua data tanggal ${deleteDate}?`)) return;

    try {
      const res = await fetch(`http://localhost:8080/api/investor-data/delete-by-date`, {
        method: 'DELETE',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tanggal: deleteDate }),
      });
      if (!res.ok) throw new Error('Gagal menghapus data');
      const data = await res.json();
      alert(data.message || 'Data berhasil dihapus');
      setSearchTerm(prev => prev); // refetch tabel setelah delete
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className={styles.pageContainer}>
      {/* Card wrapper */}
      <section className={styles.card}>
        {/* Header + Search + Upload + Delete by Date */}
        <div className={styles.tableHeader}>
          <h2 className={styles.cardTitle}>Investor Data</h2>
          <div className={styles.tableActions}>
            {/* Search */}
            <div className={styles.searchInputContainer}>
              <Search size={18} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search Investor Name"
                className={styles.searchInput}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>

            {/* Upload */}
            <button
              onClick={() => setIsModalOpen(true)}
              className={styles.uploadButton}
            >
              <Upload size={16} />
              <span>Upload Data</span>
            </button>

            {/* Delete by Date */}
            <div className={styles.deleteByDateContainer}>
              <input
                type="date"
                value={deleteDate}
                onChange={(e) => setDeleteDate(e.target.value)}
                className={styles.dateInput}
              />
              <button
                onClick={handleDeleteByDate}
                className={styles.deleteButton}
              >
                <Trash2 size={16} />
                <span>Hapus Per Tanggal</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabel Investor */}
        <div className={styles.tableSection}>
          <HomeInvestorTable searchTerm={searchTerm} onDelete={handleDelete} />
        </div>
      </section>

      {/* Upload Modal */}
      {isModalOpen && (
        <UploadModal
          onClose={() => setIsModalOpen(false)}
          onUploadSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
}
