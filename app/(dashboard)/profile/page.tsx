import styles from './ProfilePage.module.css';

const userData = {
  name: 'John Doe',
  role: 'Regular User',
  email: 'john.doe@example.com',
  memberSince: '2024-01-15',
};

export default function ProfilePage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>User Profile</h1>
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.label}>Name</span>
            <span className={styles.value}>{userData.name}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Role</span>
            <span className={styles.value}>{userData.role}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Email</span>
            <span className={styles.value}>{userData.email}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Member Since</span>
            <span className={styles.value}>{new Date(userData.memberSince).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}