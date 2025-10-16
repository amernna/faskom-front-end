"use client";

import { useState, useEffect, useCallback } from "react";
import styles from "./TableStyles.module.css";

interface StockTrader {
  investorName: string;
  norek: string;
  fromShares: number;
  toShares: number;
  difference: number;
  percentage: number;
}

type Props = {
  fromDate?: string;
  toDate?: string;
};

export default function Transactions_SellerTable({ fromDate, toDate }: Props) {
  const [data, setData] = useState<StockTrader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [fromDateInput, setFromDateInput] = useState("");
  const [toDateInput, setToDateInput] = useState("");
  const [queryParams, setQueryParams] = useState<{ fromDate: string; toDate: string }>({
    fromDate: "",
    toDate: "",
  });

  useEffect(() => {
    if (fromDate || toDate) {
      const f = fromDate ?? "";
      const t = toDate ?? "";
      setFromDateInput(f);
      setToDateInput(t);
      setQueryParams({ fromDate: f, toDate: t });
      setPage(1);
    }
  }, [fromDate, toDate]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: "seller",
        limit: "15",
        tanggal1: queryParams.fromDate,
        tanggal2: queryParams.toDate,
        pageNumber: String(page),
      });

      const res = await fetch(`http://localhost:8080/api/investor-analysis?${params.toString()}`);
      if (!res.ok) throw new Error("Gagal mengambil data penjual.");
      const json = await res.json();

      // Mapping backend ke frontend
      const mappedData: StockTrader[] = (json.sellers || []).map((item: any) => ({
        investorName: item.nama,
        norek: item.norek || "-",
        fromShares: parseInt((item.old || "0").toString().replace(/\./g, "")) || 0,
        toShares: parseInt((item.new || "0").toString().replace(/\./g, "")) || 0,
        difference: item.diff || 0,
        percentage: item.percent || 0,
      }));

      setData(mappedData);
      const apiTotalPages = json.pagination?.totalPagesSellers ?? 1;
      setTotalPages(apiTotalPages);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }, [queryParams, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = () => {
    setPage(1);
    setQueryParams({ fromDate: fromDateInput, toDate: toDateInput });
  };

  const getChangeStyle = (percentage: number) => {
    if (percentage > 0) return styles.increase;
    if (percentage < 0) return styles.decrease;
    return styles.neutral || "";
  };

  return (
    <div className={styles.tableContainer}>
      <div className={styles.header}>
        <h2 className={`${styles.title} ${styles.seller}`}>PGE Stock Seller</h2>
        <div className={styles.filters}>
          <input type="date" className={styles.input} value={fromDateInput} onChange={(e) => setFromDateInput(e.target.value)} />
          <input type="date" className={styles.input} value={toDateInput} onChange={(e) => setToDateInput(e.target.value)} />
          <button className={styles.searchButton} onClick={handleSearch} disabled={!fromDateInput || !toDateInput}>
            Search
          </button>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Memuat data penjual...</div>
      ) : error ? (
        <div className={styles.error}>Error: {error}</div>
      ) : (
        <>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Investor Name</th>
                <th className={styles.rightAlign}>From Shares</th>
                <th className={styles.rightAlign}>To Shares</th>
                <th className={styles.rightAlign}>Decrease</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Tidak ada data
                  </td>
                </tr>
              ) : (
                data.map((item, i) => (
                  <tr key={i}>
                    <td>
                      <div className={styles.nameGroup}>
                        <span>{item.investorName}</span>
                        <span className={styles.subText}>{item.norek}</span>
                      </div>
                    </td>
                    <td className={styles.rightAlign}>{item.fromShares.toLocaleString("id-ID")}</td>
                    <td className={styles.rightAlign}>{item.toShares.toLocaleString("id-ID")}</td>
                    <td className={styles.rightAlign}>
                      <div className={`${styles.changeCell} ${getChangeStyle(item.percentage)}`}>
                        <span>{item.percentage.toFixed(2)}%</span>
                        <span>{item.difference.toLocaleString("id-ID")}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className={styles.pagination}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
              &lt;
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
              &gt;
            </button>
          </div>
        </>
      )}
    </div>
  );
}
