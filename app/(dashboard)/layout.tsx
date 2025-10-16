import Header from '@/components/shared/Header';
import Sidebar from '@/components/shared/Sidebar';
import styles from './DashboardLayout.module.css';

async function getLoggedInUser() {
  return {
    name: 'Administrator',
    role: 'System Admin',
  };
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getLoggedInUser();

  return (
    <div className={styles.layoutContainer}>
      <Sidebar />
      <div className={styles.mainWrapper}>
        <Header title="PGE Stock Monitoring" user={user} />
        <main className={styles.mainContent}>{children}</main>
        <footer className={styles.footer}>Copyright © 2025, DigITS - PGE</footer>
      </div>
    </div>
  );
}