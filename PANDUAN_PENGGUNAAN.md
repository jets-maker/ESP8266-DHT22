# Panduan Lengkap Menjalankan & Menguji Proyek 1 RLP (SmartLab Monitor)

Dokumen ini dibuat agar siapa saja (termasuk anggota kelompok yang baru pertama kali membuka proyek ini) bisa **menginstal, menjalankan, dan menguji** seluruh sistem dari awal sampai akhir.

---

## 1. Isi Folder Proyek

```text
rlp-proyek1/
├── modular-system/                  # Backend NestJS (API + BFF + Swagger + Global Exception Filter)
├── ui-system/                       # Frontend React + Vite + Tailwind CSS (Desktop & Mobile)
├── esp8266-dht22/                   # Kode Arduino (.ino) untuk NodeMCU ESP8266 + Sensor DHT22
├── PANDUAN_PENGGUNAAN.md            # Panduan lengkap langkah demi langkah (file ini)
├── jalankan-proyek.bat              # Shortcut Windows untuk menjalankan Backend & Frontend sekaligus
└── README.md                        # Ringkasan teknis proyek (untuk GitHub)
```

---

## 2. Software yang Wajib Terpasang di Laptop Teman

Sebelum menjalankan proyek, pastikan di laptop sudah terpasang:
1. **Node.js (versi 20 atau 22 LTS)** — cek di CMD/Terminal dengan:
   ```bash
   node -v
   npm -v
   ```
2. **Browser** (Google Chrome / Microsoft Edge) untuk membuka dashboard & Swagger.
3. *(Khusus jika ingin upload ke alat fisik ESP8266 + DHT22)* **Arduino IDE** dengan board **ESP8266** serta library **`DHT sensor library`**, **`Adafruit Unified Sensor`**, dan **`ArduinoJson`**.

---

## 3. Cara Instalasi Pertama Kali (Cukup Sekali Saja)

Setelah ekstrak folder `rlp-proyek1`, install library untuk backend dan frontend:

### A. Install Dependency Backend (`modular-system`)
Buka Terminal / CMD di dalam folder `rlp-proyek1\modular-system`, lalu jalankan:
```bash
npm install
```

### B. Install Dependency Frontend (`ui-system`)
Buka Terminal / CMD di dalam folder `rlp-proyek1\ui-system`, lalu jalankan:
```bash
npm install
```

---

## 4. Cara Menjalankan Proyek

### Cara Cepat (Khusus Windows)
Klik dua kali file **`jalankan-proyek.bat`** di folder utama `rlp-proyek1`. File ini otomatis membuka dua jendela CMD untuk Backend dan Frontend.

### Cara Manual (2 Terminal)
1. **Terminal 1 (Backend NestJS):**
   ```bash
   cd modular-system
   npm run start:dev
   ```
   Tunggu hingga muncul tulisan: `Server berhasil berjalan di: http://localhost:3000`.

2. **Terminal 2 (Frontend React + Vite):**
   ```bash
   cd ui-system
   npm run dev
   ```
   Tunggu hingga muncul tulisan: `Local: http://localhost:5173/`.

---

## 5. Cara Menggunakan & Menguji Sistem (Tanpa Alat Fisik / Pakai Simulasi)

Anda **tidak perlu menunggu alat ESP8266** untuk mengetes seluruh sistem. Gunakan **Swagger UI**:

1. Buka Dashboard Web di browser: **`http://localhost:5173`**
2. Buka Swagger UI di tab lain: **`http://localhost:3000/api/docs`**

### A. Uji Kirim Data Sensor (`POST /v1/sensor/ingest`)
1. Di Swagger, klik **`POST /v1/sensor/ingest`** $\rightarrow$ klik **`Try it out`**.
2. Coba ubah nilai `temperature` dan `humidity`, lalu klik **`Execute`**:
   - **Normal / Optimal (Hijau/Biru):** `"temperature": 25.0, "humidity": 55.0`
   - **Warning (Kuning):** `"temperature": 32.4, "humidity": 58.0`
   - **Danger (Merah):** `"temperature": 38.0, "humidity": 45.0`
3. Kembali ke tab dashboard `http://localhost:5173` (tunggu maksimal 5 detik atau klik **Refresh Data**). Angka, warna status kartu, dan **Tabel Riwayat** otomatis berubah sesuai data yang dikirim.

### B. Uji Global Exception Filter (Error Handling Seragam)
1. Masih di `POST /v1/sensor/ingest` di Swagger, coba kirim data salah:
   ```json
   {
     "deviceId": "ESP8266-LAB-01",
     "temperature": "panas",
     "humidity": 60
   }
   ```
2. Klik **`Execute`**. Server akan mengembalikan **400 Bad Request** dengan format JSON error seragam (`success: false`, `statusCode`, `error`, `message`, `path`, `timestamp`).

### C. Uji Kontrol Lampu (`Smart Light Control`)
1. Di dashboard `http://localhost:5173`, geser slider kecerahan (`0–100%`) lalu klik **`SIMPAN KECERAHAN`**, atau klik **`MATIKAN LAMPU` / `NYALAKAN LAMPU`**.
2. Refresh halaman browser — status lampu tetap tersimpan di server backend.

### D. Uji Tampilan Mobile & Desktop (BFF Lintas Platform)
1. **Di Laptop (DevTools):** Tekan **`F12`**, lalu tekan **`Ctrl + Shift + M`** (atau klik ikon HP/Tablet di pojok kiri atas panel DevTools) untuk melihat tampilan layar HP. Atau klik tombol **`MOBILE`** di pojok kanan atas dashboard.
   - Mode **Mobile** memanggil `/v1/sensor/mobile/dashboard` & `/v1/light-control/mobile` (payload ringkas, kartu `isCompact`, tanpa tabel panjang).
   - Mode **Web/Desktop** memanggil `/v1/sensor/web/analytics` & `/v1/light-control/web` (payload lengkap + tabel riwayat).
2. **Langsung dari HP Asli:** Pastikan laptop dan HP di WiFi yang sama, cek IP laptop dengan `ipconfig` (misalnya `192.168.1.10`), lalu buka **`http://192.168.1.10:5173`** di Chrome HP. *(Pastikan port `3000` dan `5173` diizinkan di Windows Firewall jika gagal terbuka).*

---

## 6. Cara Menghubungkan Alat Fisik ESP8266 + DHT22 (Opsional)

1. Rangkai kabel:
   - `DHT22 VCC` $\rightarrow$ `3V3` ESP8266
   - `DHT22 GND` $\rightarrow$ `GND` ESP8266
   - `DHT22 DATA` $\rightarrow$ `D4` (GPIO2) ESP8266 *(tambahkan resistor 4.7k–10k ohm antara VCC dan DATA jika sensor 4-pin tanpa modul PCB)*
   - *(Opsional)* LED / Relay ke pin `D1` (GPIO5) + `GND`.
2. Buka file **`esp8266-dht22/smartlab_esp8266_dht22.ino`** di Arduino IDE.
3. Ubah 3 baris berikut:
   ```cpp
   const char* WIFI_SSID = "NAMA_WIFI_ANDA";
   const char* WIFI_PASS = "PASSWORD_WIFI_ANDA";
   const char* SERVER_BASE_URL = "http://IP_LAPTOP_ANDA:3000/v1";
   ```
   *(Cek IP laptop dengan perintah `ipconfig` di CMD)*.
4. Upload ke ESP8266 dan buka **Serial Monitor (`115200 baud`)**. Jika muncul `[POST 201]`, data sensor asli langsung masuk ke dashboard setiap 5 detik.

---

## 7. Masalah Umum & Solusinya

- **Dashboard stuck di "Menghubungkan ke BFF NestJS":** Pastikan backend `modular-system` sudah dijalankan (`npm run start:dev`) dan tidak ada error di terminalnya.
- **Port 3000 sudah dipakai (`EADDRINUSE`):** Tutup terminal backend lain yang masih aktif (mis. dari folder praktikum `rlp`) sebelum menjalankan backend `rlp-proyek1`.
- **HP / ESP8266 tidak bisa terhubung ke laptop:** Gunakan hotspot HP yang sama antara laptop dan ESP8266, lalu izinkan port `3000` dan `5173` pada Windows Firewall.
