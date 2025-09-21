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

async function testConnections() {
  console.log('🔍 Testing all connections...\n');

  // Test 1: Environment Variables
  console.log('1️⃣ Checking environment variables:');
  const required = ['ABLY_API_KEY', 'MONGODB_URI', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.log(`❌ Missing: ${missing.join(', ')}`);
    console.log('   Add these to .env.local and restart\n');
  } else {
    console.log('✅ All required env vars found\n');
  }

  // Test 2: MongoDB Connection
  console.log('2️⃣ Testing MongoDB connection:');
  try {
    if (!process.env.MONGODB_URI) {
      console.log('❌ MONGODB_URI not set');
    } else {
      const client = new MongoClient(process.env.MONGODB_URI);
      await client.connect();
      await client.db('anon_chat').admin().ping();
      console.log('✅ MongoDB connected successfully');
      await client.close();
    }
  } catch (error) {
    console.log(`❌ MongoDB failed: ${error.message}`);
  }
  console.log('');

  // Test 3: Redis Connection
  console.log('3️⃣ Testing Redis connection:');
  try {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      console.log('❌ Redis credentials not set');
    } else {
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
      });
      await redis.ping();
      console.log('✅ Redis connected successfully');
    }
  } catch (error) {
    console.log(`❌ Redis failed: ${error.message}`);
  }
  console.log('');

  // Test 4: Ably Token Generation
  console.log('4️⃣ Testing Ably token generation:');
  try {
    const response = await fetch('http://localhost:3000/api/ably-token');
    if (response.ok) {
      const token = await response.json();
      console.log('✅ Ably token generated successfully');
    } else {
      const error = await response.text();
      console.log(`❌ Ably token failed: ${error}`);
    }
  } catch (error) {
    console.log(`❌ Ably token failed: ${error.message}`);
  }
  console.log('');

  // Test 5: Health Check
  console.log('5️⃣ Testing health endpoint:');
  try {
    const response = await fetch('http://localhost:3000/api/health');
    if (response.ok) {
      const health = await response.json();
      console.log('✅ Health check passed');
      console.log(`   Database: ${health.services.database.status}`);
      console.log(`   Redis: ${health.services.redis.status}`);
      console.log(`   Ably: ${health.services.ably.status}`);
    } else {
      console.log(`❌ Health check failed: ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ Health check failed: ${error.message}`);
  }
  console.log('');

  // Test 6: Messages API
  console.log('6️⃣ Testing messages API:');
  try {
    const testMessage = {
      roomId: 'test-room',
      text: 'Test message',
      user: { id: 'test-user', name: 'Test User' }
    };
    
    const response = await fetch('http://localhost:3000/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testMessage)
    });
    
    if (response.ok) {
      console.log('✅ Messages API working');
    } else {
      const error = await response.text();
      console.log(`❌ Messages API failed: ${error}`);
    }
  } catch (error) {
    console.log(`❌ Messages API failed: ${error.message}`);
  }
  console.log('');

  console.log('🎯 Debug complete! Check the results above.');
}

// Run the tests
testConnections().catch(console.error); 