import styles from './StatusTag.module.css';

interface StatusTagProps {
  value: number;
  isPercentage?: boolean;
}

export default function StatusTag({ value, isPercentage = true }: StatusTagProps) {
  const isPositive = value > 0;
  const isNeutral = value === 0;

  const tagStyle = isNeutral ? styles.neutral : (isPositive ? styles.positive : styles.negative);
  
  const formattedValue = isPercentage ? `${Math.abs(value).toFixed(2)}%` : Math.abs(value).toLocaleString('id-ID');

  return (
    <div className={tagStyle}>
      {!isNeutral && (
        <span>{isPositive ? '▲' : '▼'}</span>
      )}
      <span>{formattedValue}</span>
    </div>
  );
}