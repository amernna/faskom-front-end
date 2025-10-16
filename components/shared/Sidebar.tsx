'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Image from 'next/image';
import {
  Home,
  BarChart2,
  Users,
  Code,
  TrendingUp,
  FileText,
  ChevronsLeft
} from 'lucide-react';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [transactionsOpen, setTransactionsOpen] = useState(false);
  const [stocksOpen, setStocksOpen] = useState(false);
  const isTransactionsActive = pathname.startsWith('/transactions');
  const isStocksActive = pathname.startsWith('/stocks');
  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      <div className={styles.logoContainer}>
        <div className={styles.logo}>
          <Image
            src="/pertamina-logo.png"
            alt="Pertamina Geothermal Energy"
            width={180}
            height={45}
          />
        </div>
        <button onClick={toggleSidebar} className={styles.toggleButton}>
          <ChevronsLeft size={20} />
        </button>
      </div>

      <nav className={styles.nav}>
        <ul>

          <li>
            <Link
              href="/home"
              className={`${styles.navLink} ${pathname === '/home' ? styles.active : ''}`}
            >
              <div className={styles.menuItem}>
                <Home size={22} className={styles.icon} />
                {!isCollapsed && <span className={styles.navText}>Dashboard</span>}
              </div>
            </Link>
          </li>


          <li>
            <div
              className={`${styles.navLink} ${isTransactionsActive ? styles.active : ''}`}
              onClick={() => setTransactionsOpen(!transactionsOpen)}
            >
              <div className={styles.menuItem}>
                <BarChart2 size={22} className={styles.icon} />
                {!isCollapsed && <span className={styles.navText}>Transactions</span>}
              </div>
            </div>
            {transactionsOpen && !isCollapsed && (
              <ul className={styles.submenu}>
                <li>
                  <Link
                    href="/transactions/pgeo-stock-buyer"
                    className={pathname.includes('/pgeo-stock-buyer') ? styles.subActive : ''}
                  >
                    PGEO Stock Buyer
                  </Link>
                </li>
                <li>
                  <Link
                    href="/transactions/pgeo-stock-seller"
                    className={pathname.includes('/pgeo-stock-seller') ? styles.subActive : ''}
                  >
                    PGEO Stock Seller
                  </Link>
                </li>
              </ul>
            )}
          </li>

          <li>
            <Link
              href="/shareholders"
              className={`${styles.navLink} ${pathname === '/shareholders' ? styles.active : ''}`}
            >
              <div className={styles.menuItem}>
                <Users size={22} className={styles.icon} />
                {!isCollapsed && <span className={styles.navText}>Shareholders</span>}
              </div>
            </Link>
          </li>

         <li>
            <Link
              href="/investor"
              className={`${styles.navLink} ${pathname === '/investor' ? styles.active : ''}`}
            >
              <div className={styles.menuItem}>
                <Users size={22} className={styles.icon} />
                {!isCollapsed && <span className={styles.navText}>Data Investors</span>}
              </div>
            </Link>
          </li>


          <li>
            <Link
              href="/api-docs"
              className={`${styles.navLink} ${pathname === '/api-docs' ? styles.active : ''}`}
            >
              <div className={styles.menuItem}>
                <Code size={22} className={styles.icon} />
                {!isCollapsed && <span className={styles.navText}>API</span>}
              </div>
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
