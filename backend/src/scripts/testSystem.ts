import { env } from "../core/env";

interface TestResult {
  name: string;
  status: "pass" | "fail" | "skip";
  message: string;
  duration?: number;
  statusCode?: number;
}

const BASE_URL = `http://localhost:${env.PORT}`;
const API_BASE = `${BASE_URL}/api/v1`;

async function testEndpoint(
  name: string,
  url: string,
  options: RequestInit = {}
): Promise<TestResult> {
  const startTime = Date.now();
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const duration = Date.now() - startTime;
    const status = response.ok ? "pass" : "fail";

    let message = `Status: ${response.status} ${response.statusText}`;
    try {
      const data = await response.json();
      message += ` | Response: ${JSON.stringify(data).substring(0, 100)}`;
    } catch {
      message += ` | Response: ${await response.text()}`;
    }

    return {
      name,
      status,
      message,
      duration,
      statusCode: response.status,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    return {
      name,
      status: "fail",
      message: `Error: ${error instanceof Error ? error.message : String(error)}`,
      duration,
    };
  }
}

async function runTests() {
  console.log("🧪 Sistem Testi Başlatılıyor...\n");
  console.log(`📍 Test URL: ${BASE_URL}\n`);

  const results: TestResult[] = [];

  // 1. Health Check
  console.log("1️⃣ Health endpoint test ediliyor...");
  const healthTest = await testEndpoint(
    "Health Check",
    `${API_BASE}/health`
  );
  results.push(healthTest);
  console.log(
    `   ${healthTest.status === "pass" ? "✅" : "❌"} ${healthTest.name}: ${healthTest.message}\n`
  );

  // 2. Auth endpoints (public)
  console.log("2️⃣ Auth endpoint'leri test ediliyor...");
  const authRegisterTest = await testEndpoint(
    "Auth - Register (POST)",
    `${API_BASE}/auth/register`,
    {
      method: "POST",
      body: JSON.stringify({
        email: `test${Date.now()}@example.com`,
        phone: "+1234567890",
        password: "test123456",
        firstName: "Test",
        lastName: "User",
        province: "Ontario",
        city: "Toronto",
        addressLine: "123 Test Street",
        serviceAreas: ["TEMIZLIK"],
      }),
    }
  );
  results.push(authRegisterTest);
  console.log(
    `   ${authRegisterTest.status === "pass" ? "✅" : "❌"} ${authRegisterTest.name}: ${authRegisterTest.message}\n`
  );

  // 3. Categories (public)
  console.log("3️⃣ Categories endpoint'i test ediliyor...");
  const categoriesTest = await testEndpoint(
    "Categories - Public (GET)",
    `${API_BASE}/categories/public`
  );
  results.push(categoriesTest);
  console.log(
    `   ${categoriesTest.status === "pass" ? "✅" : "❌"} ${categoriesTest.name}: ${categoriesTest.message}\n`
  );

  // 4. Job Groups (public)
  console.log("4️⃣ Job Groups endpoint'i test ediliyor...");
  const jobGroupsTest = await testEndpoint(
    "Job Groups (GET)",
    `${API_BASE}/job-groups`
  );
  results.push(jobGroupsTest);
  console.log(
    `   ${jobGroupsTest.status === "pass" ? "✅" : "❌"} ${jobGroupsTest.name}: ${jobGroupsTest.message}\n`
  );

  // 5. Service Offerings (public)
  console.log("5️⃣ Service Offerings endpoint'i test ediliyor...");
  const serviceOfferingsTest = await testEndpoint(
    "Service Offerings - Public (GET)",
    `${API_BASE}/service-offerings/public`
  );
  results.push(serviceOfferingsTest);
  console.log(
    `   ${serviceOfferingsTest.status === "pass" ? "✅" : "❌"} ${serviceOfferingsTest.name}: ${serviceOfferingsTest.message}\n`
  );

  // 6. Stats (public)
  console.log("6️⃣ Stats endpoint'i test ediliyor...");
  const statsTest = await testEndpoint("Stats (GET)", `${API_BASE}/stats`);
  results.push(statsTest);
  console.log(
    `   ${statsTest.status === "pass" ? "✅" : "❌"} ${statsTest.name}: ${statsTest.message}\n`
  );

  // 7. Translations (public)
  console.log("7️⃣ Translations endpoint'i test ediliyor...");
  const translationsTest = await testEndpoint(
    "Translations - Get (GET)",
    `${API_BASE}/translations/get?language=en`
  );
  results.push(translationsTest);
  console.log(
    `   ${translationsTest.status === "pass" ? "✅" : "❌"} ${translationsTest.name}: ${translationsTest.message}\n`
  );

  // 8. Geocoder (public)
  console.log("8️⃣ Geocoder endpoint'i test ediliyor...");
  const geocoderTest = await testEndpoint(
    "Geocoder - Search (GET)",
    `${API_BASE}/geocode/search?query=Toronto`
  );
  results.push(geocoderTest);
  console.log(
    `   ${geocoderTest.status === "pass" ? "✅" : "❌"} ${geocoderTest.name}: ${geocoderTest.message}\n`
  );

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 TEST ÖZETİ");
  console.log("=".repeat(60));

  const passed = results.filter((r) => r.status === "pass").length;
  const failed = results.filter((r) => r.status === "fail").length;
  const total = results.length;

  console.log(`\n✅ Başarılı: ${passed}/${total}`);
  console.log(`❌ Başarısız: ${failed}/${total}`);

  if (failed > 0) {
    console.log("\n❌ Başarısız Testler:");
    results
      .filter((r) => r.status === "fail")
      .forEach((r) => {
        console.log(`   - ${r.name}: ${r.message}`);
      });
  }

  console.log("\n📈 Detaylı Sonuçlar:");
  results.forEach((r) => {
    const icon = r.status === "pass" ? "✅" : "❌";
    const duration = r.duration ? ` (${r.duration}ms)` : "";
    console.log(
      `   ${icon} ${r.name}${duration} - ${r.statusCode || "N/A"}`
    );
  });

  console.log("\n" + "=".repeat(60));

  // Exit code
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch((error) => {
  console.error("❌ Test çalıştırılırken hata oluştu:", error);
  process.exit(1);
});

