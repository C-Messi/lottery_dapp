## lottery-dapp change

### 积分系统的引入与buyTickets接口修改

现在buyTickets接口变为：
```solidity
/**
* @notice Buy tickets for the current lottery
* @param _lotteryId: lotteryId
* @param _ticketNumbers: array of ticket numbers between 1,000,000 and 1,999,999
* @param isPoint: 是否用积分购买,true为用积分购买,false为用poq购买
* @dev Callable by users
*/
function buyTickets(uint256 _lotteryId, uint32[] calldata _ticketNumbers, bool isPoint) external;
```

新的值：
```solidity
mapping(address => uint256) public pointBalance;//用户的积分数
mapping(address => address) public inviter;//用户的邀请者

uint256 public priceTicketInPoint;// 多少积分换一张彩票
uint256 public rewardInviterPoint;// 一次能返积分
uint256 public rewardInviterNumTicket;// 多少张票能返一次积分
```

新的接口(设置邀请者，注意当用户绑定过了，就不显示绑定按钮了, 且要显示用户绑定的地址)：
```solidity
/**
* @notice Set inviter of the user
*/
function setInviter(address _inviter) external;
```

注意：把statistic部分换成积分系统展示