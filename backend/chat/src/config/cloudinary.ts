import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.Cloud_Name!,
  api_key: process.env.Api_Key!,
  api_secret: process.env.Api_Secret!,
});

// Verify configuration
const config = cloudinary.config();

if (!config.cloud_name || !config.api_key || !config.api_secret) {
  console.error('\n❌ CLOUDINARY ERROR: Missing credentials!\n');
  console.error('Check your .env file has:');
  console.error('  Cloud_Name=your_cloud_name');
  console.error('  Api_Key=your_api_key');
  console.error('  Api_Secret=your_api_secret');
  console.error('\nCurrent values:');
  console.error(`  Cloud_Name: ${process.env.Cloud_Name || '❌ MISSING'}`);
  console.error(`  Api_Key: ${process.env.Api_Key || '❌ MISSING'}`);
  console.error(`  Api_Secret: ${process.env.Api_Secret || '❌ MISSING'}`);
  console.error('\n🔗 Get credentials: https://cloudinary.com/console\n');
  process.exit(1);
}

console.log('✅ Cloudinary configured successfully');
console.log(`   Cloud Name: ${config.cloud_name}`);

export default cloudinary;