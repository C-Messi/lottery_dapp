## modify lottery-manager

### Drand Recoder Function部分

只需要读取这三个值显示就行,其他的接口不需要了
```solidity
uint32 public randomResult;
uint256 public latestLotteryId;
uint256 public requestTimeStamp;
```