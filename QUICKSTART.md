# ⚡ 快速开始 - Zen Pulse FHE

## 🎯 5 分钟部署指南

### 1️⃣ 安装依赖 (2 分钟)

```bash
# 安装前端依赖
npm install

# 安装 Hardhat 依赖
./install-hardhat.sh
# 或手动安装：
# npm install --save-dev hardhat @fhevm/solidity @fhevm/hardhat-plugin @nomicfoundation/hardhat-ethers @nomicfoundation/hardhat-toolbox
```

### 2️⃣ 配置环境变量 (1 分钟)

编辑 `.env` 文件：

```bash
# 从 MetaMask 获取私钥（账户详情 → 导出私钥）
PRIVATE_KEY=your_private_key_without_0x

# 合约地址（部署后填写）
VITE_CONTRACT_ADDRESS=
```

### 3️⃣ 部署合约 (2 分钟)

```bash
# 编译
npx hardhat compile

# 部署到 Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# 复制输出的合约地址，更新到 .env:
# VITE_CONTRACT_ADDRESS=0xYourContractAddress
```

### 4️⃣ 启动前端

```bash
npm run dev
```

访问 http://localhost:5173 🎉

---

## 📝 常用命令

```bash
# 编译合约
npx hardhat compile

# 部署到 Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# 部署到本地测试网
npx hardhat node                                    # 终端 1
npx hardhat run scripts/deploy.ts --network localhost  # 终端 2

# 验证合约
npx hardhat verify --network sepolia 0xContractAddress

# 启动前端开发服务器
npm run dev

# 构建前端
npm run build
```

## 🔑 关键文件

| 文件 | 说明 |
|------|------|
| `.env` | 环境变量（私钥、合约地址） |
| `contracts/index.sol` | 智能合约 |
| `hardhat.config.ts` | Hardhat 配置 |
| `scripts/deploy.ts` | 部署脚本 |
| `src/utils/fhe.ts` | FHE 工具函数 |
| `src/hooks/useAntiStress.ts` | 合约交互 Hook |

## 🌐 网络配置

### Sepolia 测试网
- Chain ID: 11155111
- RPC: https://ethereum-sepolia-rpc.publicnode.com
- 水龙头: https://sepoliafaucet.com/
- 浏览器: https://sepolia.etherscan.io/

## 🐛 快速故障排除

| 问题 | 解决方案 |
|------|---------|
| "insufficient funds" | 从水龙头获取 Sepolia ETH |
| "Private key not set" | 检查 `.env` 中的 `PRIVATE_KEY` |
| "Contract not configured" | 更新 `.env` 中的 `VITE_CONTRACT_ADDRESS` |
| "FHE not initialized" | 确保导入 `@zama-fhe/relayer-sdk/bundle` |
| 前端无法连接 | 重启开发服务器 `npm run dev` |

## 📊 Gas 费用（Sepolia）

- 部署合约: ~0.025 ETH
- 提交检查: ~0.002 ETH
- 每次测试需要 ~0.003 ETH

**建议**: 准备至少 0.05 ETH 用于测试

## 🎓 核心概念

### FHE (全同态加密)
- 数据在加密状态下进行计算
- 永不泄露原始数据
- 结果也是加密的

### 工作流程
```
用户输入 → 客户端加密 → 链上计算 → 加密结果 → 用户解密
  (BPM)      (FHE SDK)    (智能合约)   (ebool)    (可选)
```

### 参数类型映射

| 合约类型 | 前端方法 | JavaScript 类型 |
|---------|---------|----------------|
| `externalEuint16` | `input.add16()` | `number` |
| `externalEuint32` | `input.add32()` | `number` |
| `externalEuint64` | `input.add64()` | `bigint` |
| `externalEbool` | `input.addBool()` | `boolean` |

## 📚 详细文档

- [完整部署指南](./DEPLOYMENT.md)
- [项目文档](./README.md)
- [FHE 完整指南](./FHE_COMPLETE_GUIDE_FULL_CN(1).md)
- [Zama 官方文档](https://docs.zama.ai/)

## 💡 示例代码

### 加密数据

```typescript
import { encryptStressData } from './utils/fhe';

const { handles, inputProof } = await encryptStressData(
  75,    // BPM
  20,    // stress minutes
  contractAddress,
  userAddress
);
```

### 调用合约

```typescript
import { useAntiStress } from './hooks/useAntiStress';

const { checkStressPrivate } = useAntiStress(CONTRACT_ADDRESS);

const result = await checkStressPrivate(75, 20);
console.log(result.decisionHandle); // 加密的结果
```

---

## 🎯 测试检查清单

- [ ] 合约成功部署到 Sepolia
- [ ] 前端可以连接钱包
- [ ] 可以输入 BPM 和压力时间
- [ ] 加密和提交成功
- [ ] 可以看到加密的结果 handle
- [ ] 策略显示正确（BPM≥100 OR Stress≥15min）

---

**准备好了吗？让我们开始吧！** 🚀

需要帮助？查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 获取详细指南。
