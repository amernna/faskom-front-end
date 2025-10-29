"use client";

import styles from "./Home.module.css";
import ChartContainer from "@/components/chart/ChartContainer";
import Transactions_BuyerTable from "@/components/tables/Transactions_BuyerTable";
import Transactions_SellerTable from "@/components/tables/Transactions_SellerTable";

export default function HomePage() {
  return (
    <div className={styles.container}>
      <section className={styles.card}>
  <ChartContainer ticker="IDX" />
</section>


      <section className={styles.tableGrid}>
        <div className={styles.card}>
          <Transactions_BuyerTable />
        </div>  

        <div className={styles.card}>
          <Transactions_SellerTable />
        </div>
      </section>
    </div>
  );
}
