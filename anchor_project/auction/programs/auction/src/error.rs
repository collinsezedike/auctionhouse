use anchor_lang::prelude::*;

#[error_code]
pub enum AuctionError {
    #[msg("Invalid house account provided")]
    InvalidHouse,

    #[msg("Maximum number of auction tickets sold already")]
    AuctionSoldOut,

    #[msg("Bid amount is below the auction's starting bid")]
    BidBelowStartingBid,

    #[msg("Bid amount does not meet the minimum tick size increment")]
    BidIncrementTooSmall,

    #[msg("The auction has already ended")]
    AuctionEnded,

    #[msg("The auction has not ended")]
    AuctionNotEnded,

    #[msg("Only the highest bidder can settle this auction")]
    NotHighestBidder,

    #[msg("Cannot withdraw an auction that already has active bids")]
    AuctionHasBids,
}
