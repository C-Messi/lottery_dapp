## 对于lottery-manager的修改（for Base Sepolia）

### MockRandomGenerator => DrandRecoder

注意：这里是替换，不需要之前的接口和值了

#### 接口修改为如下: 
interfaces:
```solidity
/**
* add Drand data
*/
function addRandDomData(uint256 _round,bytes32 _randomness) external;

/**
* @notice View random data 
* @param _randomId: randomData id
*/
function viewRandomData(uint256 _randomId) external view returns (RandomData memory) ;
```

#### 值修改如下：
Value:
```solidity
uint32 public randomResult;
uint256 public latestLotteryId;

struct RandomData{
	uint256 round;
	bytes32 randomness;
	uint256 randomResult;
	uint256 timestamp;
	bool used;
}

mapping(uint256 => RandomData) public allRound;
uint256 public latestRandomId;
```

### admin部分，新增接口和值，如下:

#### 新接口
```solidity
/**
* @notice Set points price ticket
* @dev Only callable by owner
* @param _priceTicketInPoint: how much point can swap ticket 
* @param _rewardInviterPoint: num of point rewarding inviter
* @param _rewardInviterNumTicket: num of tickets trigger reward
*/
function setPointsParam(uint256 _priceTicketInPoint, uint256 _rewardInviterPoint, uint256 _rewardInviterNumTicket) external onlyOwner ;
```

#### 新的值
```solidity
uint256 public priceTicketInPoint = 100;
uint256 public rewardInviterPoint = 100;
uint256 public rewardInviterNumTicket = 10;
```