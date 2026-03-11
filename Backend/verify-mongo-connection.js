/**
 * MongoDB Connection Verification Script
 * Run this to test your database connection before deployment
 * Usage: node verify-mongo-connection.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const verifyConnection = async () => {
  console.log('🔍 Verifying MongoDB Connection...\n');
  
  // Check if MONGO_URI is set
  if (!process.env.MONGO_URI) {
    console.error('❌ MONGO_URI is not set in environment variables');
    console.error('   Create a .env file with MONGO_URI=your_connection_string');
    process.exit(1);
  }
  
  console.log('✓ MONGO_URI found');
  console.log(`  ${process.env.MONGO_URI.replace(/:[^:@]+@/, ':****@')}\n`);
  
  try {
    console.log('🔄 Attempting to connect...');
    
    const options = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };
    
    await mongoose.connect(process.env.MONGO_URI, options);
    
    console.log('✅ Successfully connected to MongoDB!');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    console.log(`   Port: ${mongoose.connection.port || 'N/A (using SRV)'}`);
    
    // Test a simple operation
    console.log('\n🔄 Testing database operations...');
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`✅ Found ${collections.length} collections:`, collections.map(c => c.name).join(', ') || 'none');
    
    await mongoose.disconnect();
    console.log('\n✅ Connection test completed successfully!\n');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Connection failed!');
    console.error('Error:', error.message);
    
    if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 Troubleshooting:');
      console.error('   1. Check if MongoDB URI is correct');
      console.error('   2. Verify network/firewall settings');
      console.error('   3. For MongoDB Atlas: Ensure IP whitelist is configured (0.0.0.0/0)');
    } else if (error.message.includes('authentication failed')) {
      console.error('\n💡 Troubleshooting:');
      console.error('   1. Check username and password in connection string');
      console.error('   2. Ensure database user has proper permissions');
    } else if (error.message.includes('timeout')) {
      console.error('\n💡 Troubleshooting:');
      console.error('   1. Network connectivity issues');
      console.error('   2. Firewall blocking port 27017');
      console.error('   3. MongoDB server is down');
    }
    
    process.exit(1);
  }
};

verifyConnection();
