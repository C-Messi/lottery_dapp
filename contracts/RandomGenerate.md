## Random generator contract

#### Mock version

for Base sepolia

**Main function**
interfaces:
```solidity
/**
* @notice Set the address for the PoqLottery
* @param _nextRandomResult: next random result
*/
function setNextRandomResult(uint256 _nextRandomResult)external onlyOwner
```

Value:
```solidity
uint32 public randomResult;
uint256 public nextRandomResult;
uint256 public latestLotteryId;
```

#### ChainLink version

for Bsc testnet

**Main function**
interfaces:
```solidity
/**
* @notice Change the fee
* @param _fee: new fee (in LINK)
*/
function setFee(uint256 _fee) external onlyOwner 

/**
* @notice Change the keyHash
* @param _keyHash: new keyHash
*/
function setKeyHash(bytes32 _keyHash) external onlyOwner 

/**
* @notice It allows the admin to withdraw tokens sent to the contract
* @param _tokenAddress: the address of the token to withdraw
* @param _tokenAmount: the number of token amount to withdraw
* @dev Only callable by owner.
*/
function withdrawTokens(address _tokenAddress, uint256 _tokenAmount) external onlyOwner
```

Value:
```solidity
bytes32 public keyHash;
bytes32 public latestRequestId;
uint32 public randomResult;
uint256 public fee;
uint256 public latestLotteryId;
```
