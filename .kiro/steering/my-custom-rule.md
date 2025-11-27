---
inclusion: always
---

# Poq lottery frontend build up

## 架构
React + Wagmi + RainbowKit + Ethers.js 

## tips
Refer to the implementation of PancakeSwap lottery

## 彩票对比逻辑
合约是将一个1000000到1999999间的数通过%1000000变为六位数并存在桶里计算的，所以实际上是判断末尾连续的匹配数量，
但我们和用户说的是从前面开始匹配，所以上传需要反转且前面补1，请求回数据去掉前面的1再反转，这样就能保证一致性