"use client";

import { RefreshCw, Bell, User, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from './Header.module.css';

interface UserData {
  name: string;
  role: string;
}

interface HeaderProps {
  title: string;
  user: UserData;
}

export default function Header({ title,user }: HeaderProps) {
  const router = useRouter();
  const [showNotif, setShowNotif] = useState(false);
  const formattedDate = new Intl.DateTimeFormat('id-ID', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }).format(new Date());

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <div className={styles.dateSection}>
          <Calendar size={16} className={styles.icon} />
          <span>{formattedDate}</span>
        </div>
        <h1 className={styles.title}>{title}</h1>
      </div>

      <div className={styles.rightSection}>
        <div className={styles.actions}>
          <button className={styles.actionButton} title="Refresh" onClick={() => window.location.reload()}>
            <RefreshCw size={20} />
          </button>
          <button className={styles.actionButton} title="Notifications" onClick={() => setShowNotif(v => !v)}>
            <Bell size={20} />
            <span className={styles.notificationDot}></span>
          </button>
        </div>
        {showNotif && (
          <div className={styles.notifications}>
            <div className={styles.notifHeader}>Notifications</div>
            <div className={styles.notifItem}>Tidak ada notifikasi baru.</div>
          </div>
        )}

        <div className={`${styles.adminProfile} ${styles.clickableProfile}`} onClick={() => router.push('/profile')}>
          <div className={styles.adminAvatar}>
            <User size={20} />
          </div>
          <div className={styles.adminInfo}>
            <span className={styles.adminName}>{user.name}</span>
            <span className={styles.adminRole}>{user.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
}