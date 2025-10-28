# 📦 Zen Pulse 部署指南

本指南将帮助你部署 Zen Pulse FHE 应用到 Sepolia 测试网。

## 📋 前置要求

1. **Node.js 18+** 或 **Bun**
2. **MetaMask 钱包** 并获取私钥
3. **Sepolia 测试网 ETH**（至少 0.05 ETH 用于部署）

### 获取 Sepolia 测试网 ETH

访问以下任一水龙头获取免费测试 ETH：

- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

## 🚀 步骤 1: 准备环境

### 1.1 获取 MetaMask 私钥

⚠️ **重要安全提示**: 只在测试网使用专门的测试钱包！

1. 打开 MetaMask
2. 点击右上角的三个点 → "账户详情"
3. 点击"导出私钥"
4. 输入密码确认
5. 复制私钥（不包含 `0x` 前缀）

### 1.2 配置环境变量

编辑项目根目录的 `.env` 文件：

```bash
# 粘贴你的私钥（不要包含 0x 前缀）
PRIVATE_KEY=your_private_key_here_without_0x

# Sepolia RPC URL (默认已配置)
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com

# 合约地址将在部署后填写
VITE_CONTRACT_ADDRESS=
```

## 🔧 步骤 2: 安装依赖

### 2.1 安装前端依赖

```bash
npm install
# 或
bun install
```

### 2.2 安装 Hardhat 依赖

你需要额外安装合约开发所需的依赖：

```bash
# 使用 npm
npm install --save-dev \
  hardhat@^2.22.0 \
  @fhevm/solidity@^0.8.0 \
  @fhevm/hardhat-plugin@^0.1.0 \
  @nomicfoundation/hardhat-ethers@^3.0.0 \
  @nomicfoundation/hardhat-toolbox@^5.0.0 \
  @types/node@^22.16.5 \
  ts-node@^10.9.0 \
  typescript@^5.6.0

# 或使用 bun
bun add -d hardhat @fhevm/solidity @fhevm/hardhat-plugin \
  @nomicfoundation/hardhat-ethers @nomicfoundation/hardhat-toolbox \
  @types/node ts-node typescript
```

## 📝 步骤 3: 编译合约

```bash
npx hardhat compile
```

你应该看到类似输出：

```
Compiled 1 Solidity file successfully (evm target: cancun).
```

## 🚢 步骤 4: 部署到 Sepolia

```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

### 预期输出

```
🚀 Deploying Zen Pulse Anti-Stress Contract...

📝 Deploying with account: 0xYourAddress
💰 Account balance: 0.1 ETH

🔨 Deploying AntiStressMode contract...
✅ AntiStressMode deployed to: 0xContractAddress123...

📋 Contract Details:
   - Owner: 0xYourAddress
   - Version: AntiStressMode/1.0.0

⚙️  Setting default policy...
✅ Default policy set:
   - BPM Threshold: 100
   - Stress Threshold: 15 minutes
   - Mode: OR

╔══════════════════════════════════════════════════════╗
║  Contract Address: 0xContractAddress123...           ║
╚══════════════════════════════════════════════════════╝
```

## ✅ 步骤 5: 更新前端配置

1. 复制输出的合约地址
2. 编辑 `.env` 文件：

```bash
VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
```

3. 保存文件

## 🎨 步骤 6: 启动前端

```bash
npm run dev
```

访问 [http://localhost:5173](http://localhost:5173)

## 🔍 步骤 7: 验证合约（可选但推荐）

在 Etherscan 上验证你的合约以提高透明度：

```bash
npx hardhat verify --network sepolia 0xYourContractAddress
```

访问 [Sepolia Etherscan](https://sepolia.etherscan.io/) 查看你的合约。

## 🧪 步骤 8: 测试应用

1. 打开浏览器访问 `http://localhost:5173`
2. 点击 "Connect Wallet" 连接 MetaMask
3. 确保 MetaMask 切换到 Sepolia 测试网
4. 输入测试数据：
   - Heart Rate: 75 BPM
   - Stress Minutes: 20
5. 点击 "Submit Private Assessment"
6. 在 MetaMask 中确认交易
7. 等待交易确认（约 15-30 秒）
8. 查看加密的结果

## 📊 Gas 费用估算

| 操作 | 预估 Gas | 预估费用 (Sepolia) |
|------|---------|-------------------|
| 部署合约 | ~2,500,000 | ~0.025 ETH |
| 设置策略 | ~50,000 | ~0.0005 ETH |
| 提交检查（私密） | ~200,000 | ~0.002 ETH |
| 提交检查（公开） | ~220,000 | ~0.0022 ETH |

## 🐛 常见问题

### 问题 1: "insufficient funds for gas"

**解决方案**:
- 确保钱包有足够的 Sepolia ETH
- 至少需要 0.05 ETH 用于部署和测试

### 问题 2: "Error: Private key is not set"

**解决方案**:
- 检查 `.env` 文件中的 `PRIVATE_KEY`
- 确保私钥不包含 `0x` 前缀
- 确保没有多余的空格或引号

### 问题 3: "Error: network does not exist"

**解决方案**:
```bash
# 检查 hardhat.config.ts 是否正确配置
# 确保 networks.sepolia 配置存在
```

### 问题 4: 部署后前端无法连接合约

**解决方案**:
1. 确认 `.env` 文件已更新合约地址
2. 重启开发服务器：`npm run dev`
3. 清除浏览器缓存或硬刷新 (Ctrl+F5)

### 问题 5: "Error: FHE library not initialized"

**解决方案**:
```typescript
// 确保导入路径正确
import { createInstance, initSDK, SepoliaConfig } from '@zama-fhe/relayer-sdk/bundle';
// 注意：必须包含 /bundle
```

## 📝 部署检查清单

在部署前，请确认：

- [ ] 已获取 Sepolia 测试网 ETH（至少 0.05 ETH）
- [ ] 已配置 `.env` 文件中的 `PRIVATE_KEY`
- [ ] 已安装所有依赖（`npm install`）
- [ ] 已安装 Hardhat 依赖
- [ ] 合约编译成功（`npx hardhat compile`）
- [ ] MetaMask 已切换到 Sepolia 测试网

部署后：

- [ ] 已保存合约地址
- [ ] 已更新 `.env` 中的 `VITE_CONTRACT_ADDRESS`
- [ ] 前端可以成功连接合约
- [ ] 可以提交测试交易
- [ ] 交易可以成功确认

## 🔒 安全提示

1. **永远不要在主网使用测试私钥**
2. **永远不要将 `.env` 文件提交到 Git**
3. **部署到主网前进行充分测试**
4. **定期更换测试钱包私钥**
5. **不要在生产环境使用默认配置**

## 📚 相关资源

- [Zama FHE 文档](https://docs.zama.ai/)
- [Hardhat 文档](https://hardhat.org/docs)
- [Sepolia Testnet Explorer](https://sepolia.etherscan.io/)
- [Ethereum Sepolia Faucet](https://sepoliafaucet.com/)

## 🆘 需要帮助？

如果遇到问题：

1. 查看 [Troubleshooting Guide](./README.md#troubleshooting)
2. 检查 [GitHub Issues](https://github.com/your-repo/issues)
3. 加入 [Zama Discord](https://discord.gg/zama)

---

**祝部署顺利！** 🎉
