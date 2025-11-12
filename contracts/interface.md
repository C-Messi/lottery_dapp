## PoqLottery
Base Sepolia
address: 0x27311b603707404b8ebaAb5c5E01a5Aa78A400a0

#### Main Functions:

**User Functions:**
- `buyTickets(uint256 _lotteryId, uint32[] calldata _ticketNumbers)`: Allows users to purchase lottery tickets for an active lottery. Each ticket has a 7-digit number between 1,000,000 and 1,999,999.
- `claimTickets(uint256 _lotteryId, uint256[] calldata _ticketIds, uint32[] calldata _brackets)`: Allows users to claim prizes for winning tickets. Users need to specify the ticket IDs and the corresponding brackets (number of matching digits).

**View Functions:**

```solidity
	enum Status {
        Pending,
        Open,
        Close,
        Claimable
    }

	struct Lottery {
        Status status;
        uint256 startTime;
        uint256 endTime;
        uint256 priceTicketInPoq;
        uint256 discountDivisor;// more smaller,more cheap
        uint256[6] rewardsBreakdown; // 0: 1 matching number // 5: 6 matching numbers
        uint256 treasuryFee; // 500: 5% // 200: 2% // 50: 0.5%
        uint256[6] PoqPerBracket;
        uint256[6] countWinnersPerBracket;
        uint256 firstTicketId;
        uint256 firstTicketIdNextLottery;
        uint256 amountCollectedInPoq;
        uint32 finalNumber;
    }

	/**
     * @notice View current lottery id
     */
    function viewCurrentLotteryId() external view override returns (uint256)

	/**
     * @notice View lottery information
     * @param _lotteryId: lottery id
     */
    function viewLottery(uint256 _lotteryId) external view returns (Lottery memory)

	/**
     * @notice View ticker statuses and numbers for an array of ticket ids
     * @param _ticketIds: array of _ticketId
     */
    function viewNumbersAndStatusesForTicketIds(uint256[] calldata _ticketIds)
        external
        view
        returns (uint32[] memory, bool[] memory)

	/**
     * @notice View rewards for a given ticket, providing a bracket, and lottery id
     * @dev Computations are mostly offchain. This is used to verify a ticket!
     * @param _lotteryId: lottery id
     * @param _ticketId: ticket id
     * @param _bracket: bracket for the ticketId to verify the claim and calculate rewards
     */
    function viewRewardsForTicketId(
        uint256 _lotteryId,
        uint256 _ticketId,
        uint32 _bracket
    ) external view returns (uint256) 

	/**
     * @notice View user ticket ids, numbers, and statuses of user for a given lottery
     * @param _user: user address
     * @param _lotteryId: lottery id
     * @param _cursor: cursor to start where to retrieve the tickets
     * @param _size: the number of tickets to retrieve
     */
    function viewUserInfoForLotteryId(
        address _user,
        uint256 _lotteryId,
        uint256 _cursor,
        uint256 _size
    )
        external
        view
        override
        returns (
            uint256[] memory,
            uint32[] memory,
            bool[] memory,
            uint256
        )

```