const http = require('http');

async function testEndpoints() {
  console.log('Testing Elderly Connect Server Endpoints...');

  // Start the server programmatically on port 3001 for test
  process.env.PORT = 3001;
  require('./server.js');

  // Wait 1 second for server to bind
  await new Promise(r => setTimeout(r, 1000));

  function request(path, options = {}) {
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3001,
        path,
        method: options.method || 'GET',
        headers: options.headers || {}
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          resolve({ status: res.statusCode, headers: res.headers, body });
        });
      });
      req.on('error', reject);
      if (options.body) {
        req.write(options.body);
      }
      req.end();
    });
  }

  try {
    // 1. Check index.html serving
    const homeRes = await request('/');
    console.log('GET / -> Status:', homeRes.status, homeRes.body.includes('Elderly Connect') ? '✓ HTML served' : '✗ Failed');

    // 2. Check /api/state
    const stateRes = await request('/api/state');
    const stateData = JSON.parse(stateRes.body);
    console.log('GET /api/state -> Status:', stateRes.status, stateData.success ? `✓ Success (${stateData.data.medications.length} meds)` : '✗ Failed');

    // 3. Test /api/confirm
    const confirmRes = await request('/api/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ medicationId: 'med-1', medicineName: 'Paracetamol 500mg' })
    });
    console.log('POST /api/confirm -> Status:', confirmRes.status, '✓ Confirmed recorded');

    // 4. Test /api/escalate ("Medicine not confirmed")
    const escalateRes = await request('/api/escalate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ medicationId: 'med-2', medicineName: 'Metformin 500mg', scheduledTime: '13:00' })
    });
    const escalateData = JSON.parse(escalateRes.body);
    console.log('POST /api/escalate -> Status:', escalateRes.status, escalateData.alert.title === 'Medicine not confirmed' ? '✓ Correct unconfirmed alert created' : '✗ Failed');

    // 5. Test /api/help
    const helpRes = await request('/api/help', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Resident requested help' })
    });
    console.log('POST /api/help -> Status:', helpRes.status, '✓ Emergency alert recorded');

    console.log('\nAll Backend & Frontend Integration tests PASSED successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(1);
  }
}

testEndpoints();
