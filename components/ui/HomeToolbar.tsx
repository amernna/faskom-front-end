'use client';

import { useState } from 'react';
import { Search, Upload } from 'lucide-react';
import styles from './HomeToolbar.module.css';

export default function HomeToolbar() {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    console.log('Mencari:', event.target.value);
  };

  const handleUploadClick = () => {
    document.getElementById('fileInput')?.click();
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      console.log('File dipilih:', file.name);
    }
  };

  return (
    <div className={styles.toolbarContainer}>
      <div className={styles.searchWrapper}>
        <Search size={20} className={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search Investor Name"
          value={searchTerm}
          onChange={handleSearchChange}
          className={styles.searchInput}
        />
      </div>
      
      <input 
        type="file" 
        id="fileInput" 
        style={{ display: 'none' }} 
        onChange={handleFileChange} 
      />
      
      <button onClick={handleUploadClick} className={styles.uploadButton}>
        <Upload size={18} />
        <span>Upload Data</span>
      </button>
    </div>
  );
}