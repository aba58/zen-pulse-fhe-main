#!/bin/bash

# Zen Pulse - Hardhat Dependencies Installation Script
# This script installs all necessary dependencies for smart contract development

echo "🚀 Installing Hardhat dependencies for Zen Pulse..."
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ Error: npm is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "📦 Installing Hardhat and related packages..."
npm install --save-dev \
  hardhat@^2.22.0 \
  @fhevm/solidity@^0.8.0 \
  @fhevm/hardhat-plugin@^0.1.0 \
  @nomicfoundation/hardhat-ethers@^3.0.0 \
  @nomicfoundation/hardhat-toolbox@^5.0.0 \
  @types/node@^22.16.5 \
  ts-node@^10.9.0 \
  typescript@^5.6.0

# Check if installation was successful
if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Hardhat dependencies installed successfully!"
    echo ""
    echo "📋 Next steps:"
    echo "   1. Configure your .env file with PRIVATE_KEY"
    echo "   2. Compile contracts: npx hardhat compile"
    echo "   3. Deploy to Sepolia: npx hardhat run scripts/deploy.ts --network sepolia"
    echo ""
else
    echo ""
    echo "❌ Installation failed. Please check the error messages above."
    exit 1
fi
