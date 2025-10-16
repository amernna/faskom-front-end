"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import styles from "./ChartContainer.module.css";

type ChartDataPoint = {
  date: string;
  price: number;
};

type TimeFilter = {
  label: string;
  value: string;
};

export default function ChartContainer({ ticker }: { ticker: string }) {
  const [activeChart, setActiveChart] = useState<"area" | "bar">("area");
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const timeFilters: TimeFilter[] = [
    { label: "1 Minggu", value: "1W" },
    { label: "1 Bulan", value: "1M" },
    { label: "3 Bulan", value: "3M" },
    { label: "6 Bulan", value: "6M" },
    { label: "1 Tahun", value: "1Y" },
    { label: "Semua", value: "MAX" },
  ];
  const [activeTimeRange, setActiveTimeRange] = useState("MAX");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("http://localhost:8080/api/stock-data");
        if (!res.ok) throw new Error("Gagal mengambil data grafik saham.");
        const result = await res.json();

        // Format data untuk Recharts
        const formatted = result.data.map((item: any) => ({
          date: new Date(item.date).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
          }),
          price: Number(item.close.toFixed(2)),
        }));

        setChartData(formatted);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [ticker, activeTimeRange]);

  const renderChart = () => {
    if (activeChart === "area") {
      return (
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 30, left: 30, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip
            labelFormatter={(label) => `Tanggal: ${label}`}
            formatter={(value) => [`${value}`, "Harga Penutupan"]}
          />
          <Area type="monotone" dataKey="price" stroke="#82ca9d" fill="#82ca9d" />
        </AreaChart>
      );
    }

    return (
      <BarChart
        data={chartData}
        margin={{ top: 10, right: 30, left: 30, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip
          labelFormatter={(label) => `Tanggal: ${label}`}
          formatter={(value) => [`${value}`, "Harga Penutupan"]}
        />
        <Bar dataKey="price" fill="#8884d8" />
      </BarChart>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Grafik Harga Saham IDX: {ticker}</h3>
        <div className={styles.toggleButtons}>
          <button
            onClick={() => setActiveChart("bar")}
            className={activeChart === "bar" ? styles.active : ""}
          >
            Bar
          </button>
          <button
            onClick={() => setActiveChart("area")}
            className={activeChart === "area" ? styles.active : ""}
          >
            Area
          </button>
        </div>
      </div>

      <div className={styles.chartWrapper}>
        {loading && <p>Memuat data grafik...</p>}
        {error && <p style={{ color: "red" }}>Error: {error}</p>}
        {!loading && !error && (
          <ResponsiveContainer width="100%" height={400}>
            {renderChart()}
          </ResponsiveContainer>
        )}
      </div>

      <div className={styles.timeFilterButtons}>
        {timeFilters.map((filter) => (
          <button
            key={filter.value}
            className={
              activeTimeRange === filter.value ? styles.activeFilter : ""
            }
            onClick={() => setActiveTimeRange(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
