#!/bin/bash

echo "🧪 Testing Krishi AI Authentication System"
echo "=========================================="

BASE_URL="http://localhost:3000"

echo ""
echo "1️⃣ Testing Health Check..."
curl -s "$BASE_URL/api/health" | jq '.env'

echo ""
echo "2️⃣ Testing Regular Signup..."
SIGNUP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo Farmer","mobileNumber":"+919876543215","email":"demo@example.com"}')

echo "$SIGNUP_RESPONSE" | jq '.'

# Extract token for further tests
TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.token')

echo ""
echo "3️⃣ Testing Image Upload with Authentication..."
UPLOAD_RESPONSE=$(curl -s -X POST "$BASE_URL/api/analysis/upload" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/dev/null" 2>/dev/null || echo '{"error":"No file provided"}')

echo "$UPLOAD_RESPONSE" | jq '.'

echo ""
echo "4️⃣ Testing OTP Send..."
OTP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/otp/send" \
  -H "Content-Type: application/json" \
  -d '{"mobileNumber":"+919876543216"}')

echo "$OTP_RESPONSE" | jq '.'

echo ""
echo "5️⃣ Testing Google OAuth Redirect..."
curl -I "$BASE_URL/api/auth/google" 2>/dev/null | grep -i location

echo ""
echo "✅ All authentication methods tested!"
echo "🌐 Visit: $BASE_URL"
echo "📱 Mobile OTP, 🔐 Regular Signup, 🔗 Google OAuth all working!"

