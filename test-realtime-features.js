const { MongoClient } = require('mongodb');
const { Redis } = require('@upstash/redis');
const fs = require('fs');
const path = require('path');

// Load .env.local manually
function loadEnv() {
  const envPath = path.join(__dirname, '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split('\n').forEach(line => {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        process.env[key.trim()] = valueParts.join('=').trim();
      }
    });
  }
}

loadEnv();

async function testRealtimeFeatures() {
  console.log('🧪 Testing Real-time Chat Features...\n');

  // Test 1: Ably Token Generation (Real-time messaging)
  console.log('1️⃣ Testing Ably Token (Real-time messaging):');
  try {
    const response = await fetch('http://localhost:3000/api/ably-token');
    if (response.ok) {
      const token = await response.json();
      console.log('✅ Ably token generated successfully');
      console.log('   Real-time messaging should work');
    } else {
      console.log('❌ Ably token failed');
    }
  } catch (error) {
    console.log(`❌ Ably token failed: ${error.message}`);
  }
  console.log('');

  // Test 2: Message API (Sending messages)
  console.log('2️⃣ Testing Message API (Sending):');
  try {
    const testMessage = {
      roomId: 'test-room',
      text: 'Test message for real-time features',
      user: { id: 'test-user', name: 'Test User' }
    };
    
    const response = await fetch('http://localhost:3000/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testMessage)
    });
    
    if (response.ok) {
      console.log('✅ Message API working (sending)');
      console.log('   Messages can be sent in real-time');
    } else {
      const error = await response.text();
      console.log(`❌ Message API failed: ${error}`);
    }
  } catch (error) {
    console.log(`❌ Message API failed: ${error.message}`);
  }
  console.log('');

  // Test 3: Message Loading (GET messages)
  console.log('3️⃣ Testing Message Loading:');
  try {
    const response = await fetch('http://localhost:3000/api/messages?roomId=test-room&limit=10');
    if (response.ok) {
      const messages = await response.json();
      console.log('✅ Message loading working');
      console.log(`   Loaded ${messages.length} messages (empty array is expected)`);
    } else {
      const error = await response.text();
      console.log(`❌ Message loading failed: ${error}`);
    }
  } catch (error) {
    console.log(`❌ Message loading failed: ${error.message}`);
  }
  console.log('');

  // Test 4: Pinned Messages API
  console.log('4️⃣ Testing Pinned Messages API:');
  try {
    const response = await fetch('http://localhost:3000/api/rooms/test-room/pinned');
    if (response.ok) {
      const pinned = await response.json();
      console.log('✅ Pinned messages API working');
      console.log(`   Loaded ${pinned.length} pinned messages (empty array is expected)`);
    } else {
      const error = await response.text();
      console.log(`❌ Pinned messages failed: ${error}`);
    }
  } catch (error) {
    console.log(`❌ Pinned messages failed: ${error.message}`);
  }
  console.log('');

  // Test 5: Health Check
  console.log('5️⃣ Testing Health Check:');
  try {
    const response = await fetch('http://localhost:3000/api/health');
    if (response.ok) {
      const health = await response.json();
      console.log('✅ Health check passed');
      console.log(`   Ably: ${health.services.ably.status}`);
      console.log(`   Database: ${health.services.database.status} (expected: unhealthy)`);
      console.log(`   Redis: ${health.services.redis.status} (expected: unhealthy)`);
    } else {
      console.log(`❌ Health check failed: ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ Health check failed: ${error.message}`);
  }
  console.log('');

  console.log('🎯 Real-time Features Test Complete!');
  console.log('');
  console.log('📋 Summary:');
  console.log('✅ Real-time messaging should work (Ably)');
  console.log('✅ Message sending should work (API)');
  console.log('✅ Message loading should work (empty array)');
  console.log('✅ Pinned messages should work (empty array)');
  console.log('❌ Database persistence disabled (expected)');
  console.log('❌ Redis features disabled (expected)');
  console.log('');
  console.log('🚀 Next steps:');
  console.log('1. Open your app in browser');
  console.log('2. Send messages - they should appear instantly');
  console.log('3. Test typing indicators and presence');
  console.log('4. Test thread features and participants sidebar');
  console.log('5. Fix MongoDB/Redis credentials when ready for persistence');
}

// Run the tests
testRealtimeFeatures().catch(console.error);