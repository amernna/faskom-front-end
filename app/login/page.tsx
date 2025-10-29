'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { setToken } from '@/utils/auth'; // simpan JWT
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

  // Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!/^08[0-9]{8,11}$/.test(phoneNumber)) {
      setError('Nomor telepon tidak valid. Gunakan format 08xxxxxxxxxx');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneNumber }),
      });

      if (!res.ok) throw new Error('Gagal request OTP');

      setStep(2);
    } catch (err: any) {
      setError('Gagal mengirim OTP. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!/^[0-9]{6}$/.test(otp)) {
      setError('Kode OTP harus 6 digit angka');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneNumber, otp }),
      });

      if (!res.ok) throw new Error('OTP salah');

      const data = await res.json();
      setToken(data.token); // simpan JWT ke localStorage
      router.push('/transactions');
    } catch (err: any) {
      setError('OTP salah atau kadaluarsa.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <div className={styles.logoContainer}>
          <Image
            src="/pertamina-logo.png"
            alt="Pertamina Geothermal Energy"
            width={200}
            height={50}
          />
        </div>

        <h1 className={styles.title}>PGE STOCK MONITORING</h1>
        <p className={styles.subtitle}>
          Selamat Datang. Silakan masuk untuk melanjutkan.
        </p>

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="phone">Nomor Telepon</label>
              <input
                id="phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="081234567890"
                required
              />
            </div>
            {error && <p className={styles.error}>{error}</p>}
            <button type="submit" disabled={isLoading} className={styles.button}>
              {isLoading ? 'Mengirim...' : 'Kirim Kode OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className={styles.form}>
            <p className={styles.otpInfo}>
              Masukkan 6 digit kode OTP untuk <strong>{phoneNumber}</strong>
            </p>
            <div className={styles.inputGroup}>
              <label htmlFor="otp">Kode OTP</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Masukkan kode OTP"
                maxLength={6}
                required
              />
            </div>
            {error && <p className={styles.error}>{error}</p>}
            <button type="submit" disabled={isLoading} className={styles.button}>
              {isLoading ? 'Memverifikasi...' : 'Login'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError('');
              }}
              className={styles.backButton}
            >
              Ganti Nomor Telepon
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
