const http = require('http');
const assert = require('assert');
const app = require('../server');

process.env.NODE_ENV = 'test';

let server;
let baseUrl;

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      method: method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          parsed = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: parsed
        });
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('=============== Starting Student API Test Suite ===============\n');

  // Start temporary server
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      console.log(`[Test Setup] Server running on ${baseUrl}`);
      resolve();
    });
  });

  let createdStudentId = null;
  let testCount = 0;
  let passedCount = 0;

  async function test(name, fn) {
    testCount++;
    try {
      await fn();
      passedCount++;
      console.log(`  ✓ PASSED: ${name}`);
    } catch (err) {
      console.error(`  ✗ FAILED: ${name}`);
      console.error(`    ${err.message}`);
    }
  }

  // 1. Health check
  await test('GET / (Health Check)', async () => {
    const res = await makeRequest('GET', '/');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.message.includes('running'));
  });

  // 2. Validation failure - Missing required fields
  await test('POST /api/students (Validation Error - Missing required fields)', async () => {
    const res = await makeRequest('POST', '/api/students', {
      firstName: 'A'
    });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.message, 'Validation failed for student input');
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length >= 3);
  });

  // 3. Validation failure - Invalid email & age out of range
  await test('POST /api/students (Validation Error - Invalid email & age)', async () => {
    const res = await makeRequest('POST', '/api/students', {
      firstName: 'John',
      lastName: 'Doe',
      email: 'not-an-email',
      age: 12, // min age is 16
      course: 'Computer Science',
      phoneNumber: '1234567890'
    });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    const emailErr = res.body.errors.find((e) => e.field === 'email');
    const ageErr = res.body.errors.find((e) => e.field === 'age');
    assert.ok(emailErr, 'Should contain email validation error');
    assert.ok(ageErr, 'Should contain age validation error');
  });

  // 4. Successful student registration
  await test('POST /api/students (Successful Registration)', async () => {
    const res = await makeRequest('POST', '/api/students', {
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice.smith@example.com',
      age: 21,
      course: 'Data Science',
      phoneNumber: '9876543210',
      gender: 'Female'
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.firstName, 'Alice');
    assert.strictEqual(res.body.data.email, 'alice.smith@example.com');
    assert.ok(res.body.data.id || res.body.data.studentId);
    createdStudentId = res.body.data.id || res.body.data.studentId;
  });

  // 5. Duplicate Registration Conflict (409)
  await test('POST /api/students (Duplicate Email Conflict 409)', async () => {
    const res = await makeRequest('POST', '/api/students', {
      firstName: 'Alice',
      lastName: 'Duplicate',
      email: 'alice.smith@example.com',
      age: 22,
      course: 'Mathematics',
      phoneNumber: '9876543210'
    });
    assert.strictEqual(res.status, 409);
    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('already registered'));
  });

  // 6. Get all students
  await test('GET /api/students (Fetch All Students)', async () => {
    const res = await makeRequest('GET', '/api/students');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data.students));
    assert.ok(res.body.data.pagination);
    assert.ok(res.body.data.students.length >= 1);
  });

  // 7. Get student by ID
  await test('GET /api/students/:id (Fetch Student Details)', async () => {
    const res = await makeRequest('GET', `/api/students/${createdStudentId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.email, 'alice.smith@example.com');
  });

  // 8. Update student
  await test('PUT /api/students/:id (Update Student Details)', async () => {
    const res = await makeRequest('PUT', `/api/students/${createdStudentId}`, {
      course: 'Artificial Intelligence'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.course, 'Artificial Intelligence');
  });

  // 9. Delete student
  await test('DELETE /api/students/:id (Delete Student Record)', async () => {
    const res = await makeRequest('DELETE', `/api/students/${createdStudentId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
  });

  // 10. Non-existent student 404
  await test('GET /api/students/:id (404 Not Found)', async () => {
    const res = await makeRequest('GET', `/api/students/${createdStudentId}`);
    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.success, false);
  });

  // 11. Invalid Route 404
  await test('GET /api/unknown-route (Route Not Found 404)', async () => {
    const res = await makeRequest('GET', '/api/unknown-route');
    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.success, false);
  });

  server.close();
  console.log(`\n================ Summary: ${passedCount}/${testCount} Tests Passed ================`);

  if (passedCount < testCount) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal Test Error:', err);
  if (server) server.close();
  process.exit(1);
});
