"use client";

import Shareholders_ActivityTable from "@/components/tables/Shareholders_ActivityTable";
import styles from '@/components/tables/TableStyles.module.css';

export default function ShareholdersPage() {
  return (
    <div>
      <section>
        <div className={styles.tableHeader}>
          <h2>Shareholders Activity</h2>
        </div>
        <Shareholders_ActivityTable />
      </section>
    </div>
  );
}