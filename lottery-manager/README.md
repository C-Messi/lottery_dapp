# PoqLottery Manager

后台管理系统，用于管理 PoqLottery 合约的 Admin 和 Operator 功能。

## 架构

- React + Wagmi + RainbowKit + Ethers.js
- TypeScript
- Vite

## 功能

### Operator Functions（操作员功能）
- **Start Lottery**: 开始新的彩票轮次
- **Close Lottery**: 关闭当前彩票轮次
- **Draw Final Number**: 抽取最终中奖号码并设为可领取状态

### Admin Functions（管理员功能）
- **Inject Funds**: 向指定彩票轮次注入资金
- **Set Addresses**: 设置操作员、金库和注入者地址
- **Set Ticket Price Range**: 设置彩票价格范围
- **Set Max Tickets Per Buy**: 设置单次购买最大彩票数量

## 安装和运行

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 预览构建结果
npm run preview
```

## 配置

所有合约地址和链配置都在 `src/config/contracts.ts` 文件中。

### 更换链和合约地址

1. 修改 `TARGET_CHAIN_ID` - 目标链 ID
2. 修改 `LOTTERY_CONTRACT_ADDRESS` - 彩票合约地址
3. 修改 `ERC20_CONTRACT_ADDRESS` - ERC20 代币合约地址
4. 在 `main.tsx` 中添加对应的链对象（如果还没有）

### 常见链 ID

- Base Sepolia: 84532
- Base Mainnet: 8453
- BSC Testnet: 97
- BSC Mainnet: 56
- Ethereum Mainnet: 1
- Ethereum Sepolia: 11155111

## 使用说明

1. **连接钱包**: 点击右上角的 "Connect Wallet" 按钮连接你的钱包
2. **切换网络**: 确保钱包连接到正确的网络（与配置中的链 ID 匹配）
3. **选择功能**: 使用顶部的标签页切换 Operator 和 Admin 功能
4. **执行操作**: 填写表单并点击相应的按钮执行操作

### 注意事项

- 执行 Admin 功能前，需要先 Approve ERC20 代币给合约
- 确保你的钱包地址有相应的权限（Admin 或 Operator）
- 所有交易都需要等待区块链确认
- 建议在测试网上先测试所有功能

## 合约常量

根据 OperatorInterface.md：

- `MIN_DISCOUNT_DIVISOR`: 300
- `MIN_LENGTH_LOTTERY`: 4 hours - 5 minutes
- `MAX_LENGTH_LOTTERY`: 4 days + 5 minutes
- `MAX_TREASURY_FEE`: 3000 (30%)

## 开发

项目结构：

```
lottery-manager/
├── src/
│   ├── components/      # React 组件
│   │   ├── AdminPanel.tsx
│   │   └── OperatorPanel.tsx
│   ├── config/          # 配置文件
│   │   └── contracts.ts
│   ├── contracts/       # 合约 ABI
│   │   ├── lotteryContract.ts
│   │   └── erc20Contract.ts
│   ├── hooks/           # 自定义 Hooks
│   │   ├── useAdmin.ts
│   │   ├── useOperator.ts
│   │   ├── useLotteryContract.ts
│   │   └── useERC20.ts
│   ├── types/           # TypeScript 类型
│   │   └── lottery.ts
│   ├── utils/           # 工具函数
│   │   └── format.ts
│   ├── App.tsx          # 主应用组件
│   └── main.tsx         # 入口文件
```

