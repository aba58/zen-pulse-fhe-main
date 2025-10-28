# 🧘 Zen Pulse - Private Stress Monitor with FHE

A privacy-preserving stress monitoring application built with Zama's Fully Homomorphic Encryption (FHE) technology. Your biometric data (heart rate and stress duration) is encrypted on your device and never exposed on-chain, ensuring complete privacy.

![Zen Pulse](https://img.shields.io/badge/FHE-Zama-blue) ![Solidity](https://img.shields.io/badge/Solidity-0.8.24-green) ![React](https://img.shields.io/badge/React-18.3-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)

## 🌟 Features

- **🔐 Complete Privacy**: Your heart rate and stress data are encrypted using FHE before leaving your device
- **⛓️ On-Chain Computation**: Smart contract evaluates stress levels on encrypted data
- **🎯 Binary Result**: Only a simple recommendation (mandatory/optional break) is revealed
- **🔒 Privacy Modes**: Choose between private (only you can decrypt) or public (transparent) results
- **📊 Real-time Policy**: Customizable thresholds for heart rate and stress duration

## 🏗️ Architecture

```
┌─────────────────┐
│   Frontend      │
│  (React + TS)   │
│                 │
│  1. User inputs │──┐
│     BPM & stress│  │ Encrypted with FHE
└─────────────────┘  │
                     ↓
              ┌──────────────┐
              │  FHE SDK     │
              │ (Client-side)│
              │  Encryption  │
              └──────┬───────┘
                     │ Encrypted handles + proof
                     ↓
              ┌──────────────┐
              │ Smart        │
              │ Contract     │
              │ (Sepolia)    │
              │              │
              │ • Verifies   │
              │ • Computes   │
              │ • Returns    │
              │   encrypted  │
              │   decision   │
              └──────────────┘
```

## 📋 Prerequisites

- Node.js 18+ or Bun
- MetaMask or compatible Web3 wallet
- Some Sepolia ETH for gas fees ([get testnet ETH](https://sepoliafaucet.com/))

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd zen-pulse-fhe-main

# Install frontend dependencies
npm install
# or
bun install
```

### 2. Deploy Smart Contract

```bash
# Install Hardhat dependencies (in a separate terminal)
# Note: Use contracts-package.json for contract dependencies
npm install --prefix . $(cat contracts-package.json | jq -r '.devDependencies | to_entries[] | "\(.key)@\(.value)"')

# Create .env file for deployment
cp .env.example .env

# Edit .env and add your private key:
# PRIVATE_KEY=your_private_key_here

# Compile contracts
npx hardhat compile

# Deploy to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia
```

After deployment, copy the contract address and update your `.env`:

```bash
VITE_CONTRACT_ADDRESS=0xYourContractAddress
```

### 3. Run Frontend

```bash
# Development mode
npm run dev

# Production build
npm run build
npm run preview
```

Visit `http://localhost:5173` in your browser.

## 📦 Project Structure

```
zen-pulse-fhe-main/
├── contracts/
│   └── index.sol              # AntiStressMode smart contract
├── scripts/
│   └── deploy.ts              # Deployment script
├── src/
│   ├── components/
│   │   ├── StressCheckForm.tsx    # Main input form
│   │   └── StressResult.tsx       # Result display
│   ├── hooks/
│   │   ├── useFHE.ts              # FHE SDK initialization
│   │   └── useAntiStress.ts       # Contract interaction
│   ├── utils/
│   │   └── fhe.ts                 # FHE utility functions
│   ├── pages/
│   │   ├── Dashboard.tsx          # Main dashboard
│   │   ├── Welcome.tsx            # Landing page
│   │   └── PublicBoard.tsx        # Public results
│   └── contexts/
│       └── Web3Context.tsx        # Web3 connection
├── hardhat.config.ts          # Hardhat configuration
├── package.json               # Frontend dependencies
├── contracts-package.json     # Contract dependencies
└── README.md
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```bash
# Required for frontend
VITE_CONTRACT_ADDRESS=0x...

# Required for deployment
PRIVATE_KEY=your_ethereum_private_key

# Optional: Custom RPC URL
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

### Smart Contract Policy

The default policy is:
- **BPM Threshold**: 100
- **Stress Threshold**: 15 minutes
- **Mode**: OR (break recommended if either threshold is exceeded)

To update the policy (owner only):

```solidity
// In your contract or via Etherscan
contract.setPolicy(
  120,  // New BPM threshold
  30,   // New stress threshold (minutes)
  1     // Mode: 0=OR, 1=AND
)
```

## 📖 Usage Guide

### For Users

1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask
2. **Enter Data**: Input your current heart rate (BPM) and stress minutes
3. **Choose Privacy Mode**:
   - **Private**: Only you can decrypt the result
   - **Public**: Anyone can see the result (for transparency/testing)
4. **Submit**: Your data is encrypted locally and sent to the blockchain
5. **View Result**: See your encrypted decision handle

### For Developers

#### Initialize FHE SDK

```typescript
import { initializeFHE } from './utils/fhe';

const fhe = await initializeFHE();
```

#### Encrypt and Submit Data

```typescript
import { useAntiStress } from './hooks/useAntiStress';

const { checkStressPrivate } = useAntiStress(CONTRACT_ADDRESS);

const result = await checkStressPrivate(75, 20); // BPM, stress minutes
console.log(result.decisionHandle); // Encrypted result
```

#### Read Contract Policy

```typescript
const { getPolicy, policy } = useAntiStress(CONTRACT_ADDRESS);

await getPolicy();
console.log(policy); // { bpmThreshold, stressMinThreshold, mode }
```

## 🔐 Security & Privacy

### What's Private?

- ✅ Your actual heart rate (BPM)
- ✅ Your actual stress duration (minutes)
- ✅ The intermediate calculations

### What's Visible?

- ⚠️ Transaction metadata (sender address, timestamp, gas fees)
- ⚠️ Encrypted decision handle (looks like random bytes)
- ⚠️ That you performed a stress check

### Encryption Details

- **Algorithm**: Zama FHE (Fully Homomorphic Encryption)
- **Key Size**: 256-bit handles
- **Proof System**: Zero-knowledge proof for input validation
- **SDK Version**: @zama-fhe/relayer-sdk 0.2.0

## 📚 Technical Documentation

### Smart Contract Functions

```solidity
// Check stress level (private result)
function checkStressPrivate(
    externalEuint16 bpmExt,
    externalEuint16 stressMinExt,
    bytes calldata proof
) external returns (ebool decisionCt)

// Check stress level (public result)
function checkStressPublic(
    externalEuint16 bpmExt,
    externalEuint16 stressMinExt,
    bytes calldata proof
) external returns (ebool decisionCt)

// Get your last decision handle
function getMyLastDecisionHandle() external view returns (bytes32)

// Update policy (owner only)
function setPolicy(uint16 bpmThr, uint16 stressMinThr, uint8 mode) external
```

### Frontend Hooks

**useFHE**: Manages FHE SDK initialization
```typescript
const { fhe, initialize, isInitializing, isInitialized, error } = useFHE();
```

**useAntiStress**: Contract interaction
```typescript
const {
  checkStressPrivate,
  checkStressPublic,
  getPolicy,
  updatePolicy,
  isChecking,
  policy
} = useAntiStress(contractAddress);
```

## 🧪 Testing

```bash
# Compile contracts
npx hardhat compile

# Run tests (TODO: Add test files)
npx hardhat test

# Deploy to local network
npx hardhat node
npx hardhat run scripts/deploy.ts --network localhost
```

## 🐛 Troubleshooting

### Common Issues

**Issue**: `Error: instance created without public blockchain key`

**Solution**: Make sure you're using the correct import path:
```typescript
import { createInstance, initSDK, SepoliaConfig } from '@zama-fhe/relayer-sdk/bundle';
```

---

**Issue**: `Error: Contract address not configured`

**Solution**: Create a `.env` file and add `VITE_CONTRACT_ADDRESS=0x...`

---

**Issue**: `Error: Execution reverted`

**Solution**: Check that:
1. Your wallet has enough Sepolia ETH
2. The contract address is correct
3. BPM is between 0-255
4. Stress minutes is between 0-1440

---

**Issue**: Encrypted handles not matching

**Solution**: Make sure you're adding values in the correct order:
```typescript
input.add16(bpm);           // First
input.add16(stressMinutes); // Second
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Zama**: For the incredible FHE technology and SDK
- **Hardhat**: For the smart contract development framework
- **shadcn/ui**: For the beautiful UI components
- **Lovable**: For the initial project scaffolding

## 📞 Support

- 📧 Email: your-email@example.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/zen-pulse-fhe/issues)
- 📖 Docs: [Zama FHE Documentation](https://docs.zama.ai/)

## 🗺️ Roadmap

- [ ] Add decryption UI for viewing actual results
- [ ] Implement historical data tracking
- [ ] Add charts for stress trends
- [ ] Multi-language support
- [ ] Mobile app version
- [ ] Integration with smartwatch APIs
- [ ] Advanced policy configurations
- [ ] Social features (anonymous aggregated stats)

---

**Built with ❤️ using Zama FHE**

**⚠️ Disclaimer**: This is a demonstration project for educational purposes. Not intended for production medical use. Always consult healthcare professionals for medical advice.
