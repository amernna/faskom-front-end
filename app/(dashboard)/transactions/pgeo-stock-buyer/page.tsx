"use client";

import TransactionsBuyerTable from '@/components/tables/Transactions_BuyerTable';
import styles from '@/components/tables/TableStyles.module.css';

export default function StockBuyerPage() {
  return (
    <div>
      <section>
        <div className={styles.tableHeader}>
          <h2>PGE Stock Buyer</h2>
        </div>
        <TransactionsBuyerTable />
      </section>
    </div>
  );
}
