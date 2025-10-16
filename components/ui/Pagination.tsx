'use client';

import styles from './Pagination.module.css';

interface PaginationProps {
  count: number;
  page: number;
  rowsPerPage: number;
}

export default function Pagination({ count, page, rowsPerPage }: PaginationProps) {
  const from = count === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const to = Math.min(page * rowsPerPage, count);

  return (
    <div className={styles.pagination}>
      <span>Rows per page: {rowsPerPage}</span>
      <span>{from}-{to} of {count}</span>
      <div className={styles.buttons}>
        <button disabled={page <= 1}>&lt;</button>
        <button disabled={to >= count}>&gt;</button>
      </div>
    </div>
  );
}