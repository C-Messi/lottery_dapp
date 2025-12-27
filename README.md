# PoqLottery可视化交互界面

合约来源：https://github.com/C-Messi/lottery_foundry 或 https://github.com/C-Messi/lottery_hardhat

## 使用

以PC端为例:

先到lottery-dapp/src/config下填写部署的合约的地址和对应网络
```javascript
export const TARGET_CHAIN_ID = YourChainId; 
export const LOTTERY_CONTRACT_ADDRESS = YourLotteryContractAddress as const; 
```

然后
````bash
cd lottery-dapp
npm i
npm run dev
````

## 后续

继续开发lottery-backend