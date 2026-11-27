// Native global fetch in Node v26


const BASE_URL = 'http://127.0.0.1:5000/api';

async function runTests() {
  console.log('🧪 Starting KHASHABA E2E Automated Verification Test Suite...\n');
  let passed = 0;
  let failed = 0;

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
      failed++;
    }
  };

  try {
    // 1. Health
    const resHealth = await fetch(`${BASE_URL}/health`);
    const dataHealth = await resHealth.json();
    assert(dataHealth.status === 'online', '1. Server Health Check API');

    // 2. User Registration & OTP Email Verification
    const testEmail = `test_${Date.now()}@khashaba.dz`;
    const resReg = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'Password123@',
        name: 'كريم بلحاج',
        role: 'supplier',
        wilaya: '07 - بسكرة'
      })
    });
    const dataReg = await resReg.json();
    assert(dataReg.success === true && dataReg.demoOtpCode, '2. User Registration & OTP generation');

    // Verify OTP
    const resOtp = await fetch(`${BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, otp: dataReg.demoOtpCode })
    });
    const dataOtp = await resOtp.json();
    assert(dataOtp.success === true && dataOtp.token, '3. Email OTP Verification and Token Issuance');
    const userToken = dataOtp.token;

    // 4. Submit Professional Verification (RC / NIF)
    const resPro = await fetch(`${BASE_URL}/auth/verify-professional`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        commercialRegister: '07/00-9999999B26',
        nif: '002607099999999',
        activityType: 'supplier'
      })
    });
    const dataPro = await resPro.json();
    assert(dataPro.success === true, '4. Professional Verification Submission (Law 18-05 & CNRC)');

    // 5. Post Wood Waste Listing
    const resWaste = await fetch(`${BASE_URL}/waste`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        title: 'نشارة صنوبر فحص تجريبي',
        categoryId: 'cat_clean_sawdust',
        quantityKg: 2000,
        priceDzd: 18,
        moisturePercent: 11.0,
        cleanlinessRating: 'نظيفة ومفروزة',
        wilaya: '07 - بسكرة'
      })
    });
    const dataWaste = await resWaste.json();
    assert(dataWaste.success === true && dataWaste.listing?.id, '5. Wood Waste Listing Creation');

    // 6. Smart Match Algorithm
    const resMatch = await fetch(`${BASE_URL}/waste/smart-match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetCategory: 'cat_clean_sawdust',
        buyerWilaya: '07 - بسكرة',
        minQuantityKg: 1000
      })
    });
    const dataMatch = await resMatch.json();
    assert(dataMatch.success === true && dataMatch.matches?.length > 0, '6. Smart Match Algorithm (Logistics, Proximity & CO2)');

    // 7. Schedule Collection Request (Reverse Logistics)
    const resCol = await fetch(`${BASE_URL}/logistics/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        wasteCategory: 'نشارة خشب الصنوبر',
        estimatedWeightKg: 2000,
        pickupAddress: 'المنطقة الصناعية، بسكرة'
      })
    });
    const dataCol = await resCol.json();
    assert(dataCol.success === true && dataCol.request?.qrCodeVerification, '7. Reverse Logistics Collection Scheduling & QR Generation');
    const qrCode = dataCol.request.qrCodeVerification;

    // 8. Verify QR Code Handover
    const resQr = await fetch(`${BASE_URL}/logistics/verify-qr`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ qrCode })
    });
    const dataQr = await resQr.json();
    assert(dataQr.success === true && dataQr.request?.status === 'completed', '8. Handover & Delivery QR Code Verification');

    // 9. Smart 3D Configurator Pricing Calculation
    const resConfig = await fetch(`${BASE_URL}/configurator/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        unitType: 'kiosk',
        length: 5.0,
        width: 3.5,
        panelType: 'ecoboard_18',
        deliveryWilaya: '07 - بسكرة'
      })
    });
    const dataConfig = await resConfig.json();
    assert(dataConfig.success === true && dataConfig.calculation?.costs?.totalAmountDzd > 0, '9. Smart 3D Configurator Real-Time DZD Pricing');

    // 10. Order Placement & Sandbox SATIM/CIB Payment
    const resOrder = await fetch(`${BASE_URL}/orders/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        items: [
          { productId: 'prd_composite_board_18', title: 'لوح EcoBoard', unitPriceDzd: 3850, quantity: 10 }
        ],
        shippingAddress: 'حي العالية، بسكرة',
        wilaya: '07 - بسكرة',
        paymentMethod: 'CIB_SATIM'
      })
    });
    const dataOrder = await resOrder.json();
    assert(dataOrder.success === true && dataOrder.order?.orderNumber, '10. Order Creation with Timeline Generation');

    // Sandbox payment
    const resPay = await fetch(`${BASE_URL}/payments/process-sandbox`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        orderId: dataOrder.order.id,
        paymentMethod: 'CIB_SATIM',
        amountDzd: dataOrder.order.totalAmountDzd
      })
    });
    const dataPay = await resPay.json();
    assert(dataPay.success === true && dataPay.transaction?.status === 'success_sandbox', '11. Modular Payment Processing (SATIM / CIB Sandbox)');

    // 12. Digital Environmental Contribution Certificate Verification
    const resCert = await fetch(`${BASE_URL}/impact/verify/KH-CERT-2026-BIS-0077`);
    const dataCert = await resCert.json();
    assert(dataCert.success === true && dataCert.isValid === true, '12. Digital Environmental Certificate QR Verification');

    // 13. KHASHABA AI Multilingual Assistant Query
    const resAi = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'كيف يتم فرز نشارة الخشب لتصنيع الألواح في بسكرة؟', lang: 'ar' })
    });
    const dataAi = await resAi.json();
    assert(dataAi.success === true && dataAi.reply?.length > 20, '13. KHASHABA AI Specialized Assistant Engine');

    console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed out of ${passed + failed} assertions.`);
    if (failed === 0) {
      console.log('🎉 ALL INTEGRATION CRITICAL PATHS VERIFIED SUCCESSFULLY!');
    }
  } catch (err) {
    console.error('Test execution error:', err);
  }
}

runTests();
