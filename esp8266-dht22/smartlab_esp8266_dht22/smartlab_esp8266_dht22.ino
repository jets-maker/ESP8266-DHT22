/*
 * SmartLab Environment Monitor & Light Control
 * Hardware: NodeMCU ESP8266 + Sensor DHT22 (+ Opsional LED/Relay)
 *
 * Library yang dibutuhkan di Arduino IDE:
 * 1. ESP8266 Board Package (via Boards Manager)
 * 2. DHT sensor library by Adafruit
 * 3. Adafruit Unified Sensor
 * 4. ArduinoJson (v6 / v7)
 */

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <DHT.h>
#include <ArduinoJson.h>

// ===== KONFIGURASI WIFI & SERVER NESTJS =====
const char* WIFI_SSID = "OPPO A12";
const char* WIFI_PASS = "emi180106";

// Ganti dengan IP lokal laptop tempat NestJS berjalan (cek via ipconfig)
const char* SERVER_BASE_URL = "http://192.168.43.251:3000/v1";
const char* DEVICE_ID = "ESP8266-LAB-01";
const char* DEVICE_NAME = "DHT22-Lab-Utama";

// ===== KONFIGURASI PIN =====
#define DHTPIN D4       // GPIO2 pada NodeMCU ESP8266
#define DHTTYPE DHT22
#define LED_PIN D1      // GPIO5 (opsional: LED / Modul Relay)

DHT dht(DHTPIN, DHTTYPE);
WiFiClient wifiClient;

unsigned long lastSendTime = 0;
const unsigned long SEND_INTERVAL_MS = 5000; // Kirim tiap 5 detik

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  Serial.print("Menghubungkan ke WiFi ");
  Serial.println(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Terhubung! IP ESP8266: " + WiFi.localIP().toString());
}

void sendSensorData(float temperature, float humidity) {
  HTTPClient http;
  String url = String(SERVER_BASE_URL) + "/sensor/ingest";

  http.begin(wifiClient, url);
  http.addHeader("Content-Type", "application/json");

  JsonDocument doc;
  doc["deviceId"] = DEVICE_ID;
  doc["deviceName"] = DEVICE_NAME;
  doc["temperature"] = round(temperature * 10.0) / 10.0;
  doc["humidity"] = round(humidity * 10.0) / 10.0;

  String payload;
  serializeJson(doc, payload);

  int httpCode = http.POST(payload);
  if (httpCode > 0) {
    String response = http.getString();
    Serial.printf("[POST %d] %s\n", httpCode, response.c_str());
  } else {
    Serial.printf("[POST ERROR] %s\n", http.errorToString(httpCode).c_str());
  }
  http.end();
}

void syncLightState() {
  HTTPClient http;
  String url = String(SERVER_BASE_URL) + "/light-control/mobile";

  http.begin(wifiClient, url);
  int httpCode = http.GET();

  if (httpCode == HTTP_CODE_OK) {
    String body = http.getString();
    JsonDocument doc;
    DeserializationError err = deserializeJson(doc, body);
    if (!err) {
      bool isOn = doc["isOn"] | false;
      digitalWrite(LED_PIN, isOn ? HIGH : LOW);
      Serial.printf("[LIGHT SYNC] Lampu: %s\n", isOn ? "ON" : "OFF");
    }
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  dht.begin();
  connectWiFi();
}

void loop() {
  connectWiFi();

  unsigned long now = millis();
  if (now - lastSendTime >= SEND_INTERVAL_MS) {
    lastSendTime = now;

    float humidity = dht.readHumidity();
    float temperature = dht.readTemperature();

    if (isnan(humidity) || isnan(temperature)) {
      Serial.println("Gagal membaca sensor DHT22! Cek kabel/pull-up resistor.");
    } else {
      Serial.printf("DHT22 -> Suhu: %.1f °C | Kelembapan: %.1f %%\n", temperature, humidity);
      sendSensorData(temperature, humidity);
    }

    syncLightState();
  }
}
