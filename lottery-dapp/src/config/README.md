# 合约配置说明

## 如何更换链和代币

所有合约地址和链配置都集中在 `contracts.ts` 文件中，方便快速更换。

### 1. 更新链配置

在 `contracts.ts` 文件中：

```typescript
// 修改 TARGET_CHAIN_ID 为你的目标链 ID
export const TARGET_CHAIN_ID = 84532; // 例如：Base Sepolia
```

常见链 ID：
- Base Sepolia: 84532
- Base Mainnet: 8453
- Ethereum Mainnet: 1
- Ethereum Sepolia: 11155111

### 2. 更新合约地址

在 `contracts.ts` 文件中：

```typescript
// 更新彩票合约地址
export const LOTTERY_CONTRACT_ADDRESS = "0x..." as const;

// 更新 ERC20 代币合约地址
export const ERC20_CONTRACT_ADDRESS = "0x..." as const;
```

### 3. 更新 main.tsx 中的链对象

在 `main.tsx` 文件中：

```typescript
// 1. 导入你的目标链
import { yourChain } from "wagmi/chains";

// 2. 添加到 chains 数组
chains: [mainnet, yourChain],

// 3. 添加 transport
transports: {
  [mainnet.id]: http(),
  [yourChain.id]: http(),
},
```

### 注意事项

- 合约接口（ABI）保持不变，只需要更新地址
- 确保目标链已添加到 `main.tsx` 的 `chains` 数组中
- 所有使用合约的地方会自动使用新的配置

