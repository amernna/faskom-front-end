"use client";

import Transactions_BuyerTable from "@/components/tables/Transactions_BuyerTable";
import Transactions_SellerTable from "@/components/tables/Transactions_SellerTable";
import styles from '@/components/tables/TableStyles.module.css';

export default function TransactionsPage() {
  return (
    <div className={styles.gridContainer}>
      <section>
        <Transactions_BuyerTable />
      </section>
      <section>
        <Transactions_SellerTable />
      </section>
    </div>
  );
}