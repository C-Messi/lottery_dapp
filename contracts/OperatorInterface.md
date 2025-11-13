## For PoqLottery

#### Main Functions:

**Admin Functions:**
- `injectFunds(uint256 _lotteryId, uint256 _amount)`: Injects additional POP tokens into a lottery round to increase the prize pool.
- `setOperatorAndTreasuryAndInjectorAddresses(address _operatorAddress, address _treasuryAddress, address _injectorAddress)`: Sets addresses for operator, treasury, and injector roles.
- `setMinAndMaxTicketPriceInCake(uint256 _minPriceTicketInCake, uint256 _maxPriceTicketInCake)`: Sets the minimum and maximum price for lottery tickets.
- `setMaxNumberTicketsPerBuy(uint256 _maxNumberTicketsPerBuy)`: Sets the maximum number of tickets a user can buy in a single transaction.

**Operator Functions:**
- `startLottery(uint256 _endTime, uint256 _priceTicketInCake, uint256 _discountDivisor, uint256[6] calldata _rewardsBreakdown, uint256 _treasuryFee)`: Starts a new lottery round with specified parameters including end time, ticket price, reward breakdown, and treasury fee.
- `closeLottery(uint256 _lotteryId)`: Closes an active lottery after its end time and requests random number generation for the winning number.
- `drawFinalNumberAndMakeLotteryClaimable(uint256 _lotteryId, bool _autoInjection)`: Draws the final winning number, calculates rewards for each bracket, and makes the lottery claimable.

#### Constants:
- `MIN_DISCOUNT_DIVISOR`: 300 - Minimum divisor for calculating bulk ticket discounts
- `MIN_LENGTH_LOTTERY`: 4 hours - 5 minutes - Minimum duration for a lottery
- `MAX_LENGTH_LOTTERY`: 4 days + 5 minutes - Maximum duration for a lottery
- `MAX_TREASURY_FEE`: 3000 (30%) - Maximum treasury fee percentage

#### Index
- `uint256 public maxNumberTicketsPerBuyOrClaim = 100;`
- `uint256 public maxPriceTicketInCake = 50 ether;`
- `uint256 public minPriceTicketInCake = 0.005 ether;`
- `uint256 public pendingInjectionNextLottery;`

