# Project Description

**Deployed Frontend URL:** [https://auctionhouse-olive.vercel.app/](https://auctionhouse-olive.vercel.app/)

**Solana Program ID:** [8hTgE2LhjDmj7zyRDy3snJyipeBtX6HWztodZPSAxGhc](https://solscan.io/account/8hTgE2LhjDmj7zyRDy3snJyipeBtX6HWztodZPSAxGhc?cluster=devnet)

## Project Overview

### Description

This dApp is a decentralized auction marketplace for NFTs, allowing users to create auctions, place bids, and settle auctions securely on-chain. It ensures fairness and transparency by enforcing auction rules programmatically through smart contracts. Sellers can list NFTs with a starting price and tick size, while buyers compete by submitting bids. The highest bidder at the end of the auction period is entitled to claim the NFT, and the seller receives the proceeds. The system also prevents unauthorized settlement, ensures bids meet minimum increments, and restricts sellers from withdrawing once bids have been placed.

### Key Features

-   Auction Creation: Any user can list their NFT for auction, specifying parameters such as starting bid and tick size.
-   Bidding: Users can place bids that meet or exceed the starting price and follow the defined increment rules.
-   Auction Settlement: At the end of the auction period, the highest bidder can settle the auction and claim the NFT, while funds are transferred to the seller.
-   Seller Withdrawals: Sellers can withdraw their NFT only if no bids have been placed and the auction is still active.
-   Error Handling & Safeguards: Comprehensive checks to prevent expired auctions from being settled, low-increment bids from being placed, or unauthorized users from settling.

### How to Use the dApp

1. **Connect Wallet**

2. **Initialize Auction:**

    - Select the NFT from your wallet that you want to auction.
    - Enter auction details: NFT mint, starting bid, and tick size (minimum bid increment)
    - Confirm the transaction to list your NFT on the auction marketplace.

3. **Buy Ticket:**

    - Select the auction you want to join and buy a ticket at the displayed price.
    - Confirm the transaction; once complete, your ticket will be stored on-chain and tied to your wallet.  
      **NOTE:** valid ticket is required before you can place a bid.

4. **Bid in Auction:**

    - Enter your bid amount. If it’s the first bid, it must be at least the starting bid. If bids already exist, your bid must exceed the current highest bid by at least the tick size.
    - Confirm the transaction in your wallet. If successful, your bid will become the new highest bid.
    - You may place additional bids as long as you still hold a valid ticket and the auction is active.

## Program Architecture

At a high level, the program follows a House → Auction → Bidder structure.

-   The House serves as the governing authority, defining global parameters such as ticket price, gratuity percentage, and auction duration. It also manages the treasury where revenues are collected.
-   Each Auction is created under a House and represents the listing of a specific NFT. It stores the seller, bidding rules, and keeps track of the highest bid.
-   Tickets give bidders access to the auctions, ensuring only eligible participants can place bids.

The data flow is straightforward:

1. A seller initializes an auction under the House.
2. Bidders purchase tickets to participate.
3. They place bids, with the program enforcing increment rules.
4. Once the auction duration ends, the winner can settle and claim the NFT, while the seller and treasury receive payouts.
5. If no bids exist, the seller can withdraw the NFT.

This structure ensures that all auctions remain consistent with the rules of the House, while still allowing flexibility for sellers and bidders.

### PDA Usage

Program Derived Addresses (PDAs) are used throughout the auction program to ensure that key accounts can be deterministically generated, uniquely tied to each auction, and securely managed by the program without relying on private keys.

**PDAs Used:**

-   House PDA: The house PDA represents an individual auction "house" where a specific NFT is listed. It is derived using a static seed such as "house" combined u64 seed which will serves as the house ID/differentiator. The house PDA stores the core auction configuration, such as the duration for auctions and ticket prices.
-   Auction PDA: This PDA represents an individual auction instance. It is derived using the following seeds: "auction", NFT mint address and the seller address. This ensures that each NFT onwed by a user can only have one active auction associated with it. This fields stored in this PDA includes the opening bid, tick size, time the auction was created, highest bid amount and highest bidder ticket.
-   Ticket PDA: This PDA stores ticket ownership for bidders. It is derived using the seeds "ticket", the auction PDA, and the bidder’s wallet address. The ticket enforces eligibility, making sure only users who purchased tickets can submit bids.
-   Treasury PDA: The treasury PDA serves as the house purse that securely holds all SOL revenue from ticket sales. It is derived with seeds like "treasury" and the auction’s house PDA address, making it uniquely tied to and exclusively managed the house.

### Program Instructions

The auction program defines a set of core instructions that govern the entire lifecycle of an NFT auction, from setup to settlement. Each instruction is designed to be minimal, secure, and composable, ensuring a smooth flow of ownership and funds without requiring trust in external parties.

**Instructions Implemented:**

-   Initialize House: Creates and configures a new auction house. A house serves as the environment where multiple auctions can be initialized. Parameters include a unique seed for PDA derivation, ticket price for participation, gratuity percentage (compensation for unbidded auctions or dividend paid to highest bidder), and the default auction duration.
-   Initialize Auction: Starts a new auction within an existing house. The seller provides the NFT they want to auction, sets the opening bid, and defines the tick size (minimum increment between bids). This instruction transfers the NFT to a vault account that is managed by the house until the auction is settled or withdrawn.
-   Buy Ticket: Allows users to pay the ticket price set by the house in order to participate in auctions. This mechanism ensures only committed participants can bid, creating an additional revenue stream for the house treasury.
-   Bid in Auction: Enables a user to place a bid on an active auction. The program enforces bidding rules: the first bid must meet or exceed the starting bid, and subsequent bids must exceed the last highest bid by at least the tick size.
-   Settle Auction: Finalizes an auction after its expiration time. Only the highest bidder can successfully settle. On settlement, the highest bidder receives the NFT, the seller receives the winning bid amount and the house treasury rewards the buyer based on the gratuity percentage.
-   Withdraw Auction: Lets the seller withdraw their NFT from an auction, but only if no valid bids have been placed. This ensures fairness by preventing sellers from pulling out once participants have committed.

### Account Structure

1. House Account: Represents an auction house. It stores global configuration, such as auction duration, ticket price, and fee percentage. Each auction must be tied to a house, ensuring consistent rules.

```rust
#[account]
#[derive(InitSpace)]
pub struct House {
    pub bump: u8,             // PDA bump for the House account
    pub treasury_bump: u8,    // PDA bump for the Treasury account
    pub gratuity_pct: u16,    // Fee % (bps) from ticket sales shared with seller/buyer
    pub auction_duration: i64,// Default auction length (in seconds)
    pub ticket_price: u64,    // Cost for participants to buy a ticket
    pub seed: u64,            // Unique seed used to derive the House PDA
}
```

2. Auction Account: Represents an individual auction. Tracks the auctioned NFT, its parameters (opening bid, tick size), and dynamic state (highest bid and bidder).

```rust
#[account]
#[derive(InitSpace)]
pub struct Auction {
    pub bump: u8,                        // PDA bump for Auction account
    pub opening_bid: u64,                // Minimum bid required to start
    pub tick_size: u64,                  // Minimum increment for each new bid
    pub created_at: i64,                 // Auction creation timestamp
    pub mint: Pubkey,                    // NFT mint being auctioned
    pub house: Pubkey,                   // Reference to the House PDA this auction belongs to
    pub seller: Pubkey,                  // The wallet that listed the NFT
    pub highest_bid: Option<u64>,        // Current highest bid (None if no bids yet)
    pub highest_bidder: Option<Pubkey>,  // Current highest bidder (None if no bids yet)
}
```

3. Ticket Account: Represents a bidder’s access to auctions within a house. A user must purchase a ticket before bidding, ensuring commitment and generating revenue for the house treasury.

## Testing

```rust
#[account]
#[derive(InitSpace)]
pub struct Ticket {
    pub bump: u8,          // PDA bump for Ticket account
    pub house: Pubkey,     // House PDA this ticket is tied to
    pub bidder: Pubkey,    // The wallet that owns this ticket
}
```

### Test Coverage

My testing strategy covers all major flows of the auction lifecycle as well as a variety of failure modes to ensure robustness.

**Happy Path Tests:**

-   House Initialization

    -   Initializes Alice’s auction house with correct parameters.
    -   Initializes Bob’s auction house with correct parameters.

-   Auction Initialization

    -   Successfully initializes an auction in an initialized house.
    -   Stores correct seller, mint, house, opening bid, and tick size values.

-   Ticket Purchase

    -   Bidder can successfully purchase a ticket for their own auction.
    -   Bidder can successfully purchase a ticket for another user’s auction.

-   Bidding

    -   Highest bidder is updated correctly when bids are placed.
    -   Tick size enforcement works correctly when increasing bids.

-   Auction Settlement

    -   Auction can be settled by the correct highest bidder after the auction ends.
    -   NFT is transferred to the winning bidder.

-   Auction Withdrawal
    -   Seller can successfully withdraw their NFT if no bids were placed after the auction ends.

**Unhappy Path Tests:**

-   Auction Initialization Failures

    -   Fails if trying to initialize an auction in an uninitialized house.
    -   Fails if trying to auction an NFT that is already listed.

-   Ticket Purchase Failures

    -   Fails if trying to buy a ticket after the auction has ended.

-   Bidding Failures

    -   Fails if bid is below the opening bid.
    -   Fails if bid increment is smaller than tick size.
    -   Fails if bidding without a ticket.
    -   Fails if trying to bid in an ended auction.

-   Settlement Failures

    -   Fails if trying to settle before auction end.
    -   Fails if non–highest bidder tries to settle.

-   Withdrawal Failures
    -   Fails if trying to withdraw before auction end.
    -   Fails if a non-seller attempts withdrawal.
    -   Fails if attempting to withdraw an auction that has active bids.

### Running Tests

```bash
# Commands to run your tests
anchor test
```

### Additional Notes for Evaluators

This project was designed to demonstrate a minimal yet functional NFT auction system on Solana. The emphasis is on clarity of program logic, correct PDA usage, and safe handling of auction rules. While it is not a production-ready marketplace, it covers the essential mechanics: listing NFTs, enforcing bidding rules, settling outcomes, and handling treasury flows through PDAs.

The house account and treasury PDA establish governance and revenue distribution in a transparent way. The auction duration and gratuity percentage are configurable, giving flexibility while keeping the logic straightforward. Error handling has been carefully implemented to provide descriptive messages, making debugging and user feedback easier.

For simplicity, features like royalties, multi-token payments, or complex fee splits were intentionally left out. These could be added as future improvements. The current implementation is lightweight, focused, and aims to clearly show an understanding of Solana program design patterns.

At this stage, the frontend only implements auction initialization, ticket purchase and bidding, and auction withdrawal and settlement. It does not yet cover house initialization, which remain CLI/program-only operations. This would be esposed to an admin-only dashboard, which is yet to be developed.

Lastly, the tests will NOT pass on devnet. Only run the tests on localnet.
