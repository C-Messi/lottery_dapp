# POQ Lottery Mobile

移动端版本的 POQ 彩票应用，专为手机端优化设计。

## 架构

- React + Wagmi + RainbowKit + Ethers.js
- 与 `lottery-dapp` 使用相同的技术栈和合约接口

## 功能

1. **Round Pool（奖池展示）** - 查看当前和历史彩票轮次信息
2. **Buy（购买彩票）** - 使用 POQ 或积分购买彩票
3. **My Tickets（我的彩票）** - 查看和管理已购买的彩票
4. **Points（积分系统）** - 查看积分余额、设置邀请者等

## 移动端特性

- 底部导航栏，方便切换不同功能模块
- 响应式设计，适配各种手机屏幕尺寸
- 触摸优化，按钮和交互元素针对移动端优化
- 安全区域支持，适配带刘海的设备

## 安装和运行

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 配置

合约地址和链配置在 `src/config/contracts.ts` 中，与 `lottery-dapp` 使用相同的配置。

## 与 lottery-dapp 的区别

- 使用底部导航栏替代侧边栏布局
- 每个功能模块独占整个屏幕
- 针对移动端优化的字体大小和间距
- 触摸友好的按钮尺寸和交互反馈

