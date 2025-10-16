"use client";

import TransactionsSellerTable from '@/components/tables/Transactions_SellerTable';
import styles from '@/components/tables/TableStyles.module.css';

export default function StockSellerPage() {
  return (
    <div>
      <section>
        <div className={styles.tableHeader}>
          <h2>PGE Stock Seller</h2>
        </div>
        <TransactionsSellerTable />
      </section>
    </div>
  );
}
