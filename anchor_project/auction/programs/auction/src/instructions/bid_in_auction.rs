use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{AUCTION_SEED, HOUSE_SEED, TICKET_SEED},
    error::AuctionError,
    state::{Auction, House, Ticket},
};

pub fn _bid_in_auction(ctx: Context<BidInAuction>, amount: u64) -> Result<()> {
    let ticket = &ctx.accounts.ticket;
    let auction = &mut ctx.accounts.auction;

    // Check if auction has ended
    let time_elasped = Clock::get()?.unix_timestamp - auction.created_at;
    require!(
        time_elasped < ctx.accounts.house.auction_duration,
        AuctionError::AuctionEnded
    );

    // 1. Bid amount checks
    match auction.highest_bid {
        // If no bid has been made previously, check if the bid amount is up to the starting bid
        None => require!(
            amount >= auction.opening_bid,
            AuctionError::BidBelowStartingBid
        ),
        // Otherwise, check if the bid amount is greater than the highest bid by at least the tick size
        Some(last_bid) => require!(
            amount >= last_bid + auction.tick_size,
            AuctionError::BidIncrementTooSmall
        ),
    }

    // 2. Update the auction account
    auction.highest_bid = Some(amount);
    auction.highest_bidder = Some(ticket.key()); // Store the ticket pubkey not the actual bidder pubkey

    Ok(())
}

#[derive(Accounts)]
pub struct BidInAuction<'info> {
    #[account(mut)]
    pub bidder: Signer<'info>,

    #[account(
        mut,
        has_one = house @ AuctionError::InvalidHouse,
        seeds = [AUCTION_SEED, auction.mint.key().as_ref(), auction.seller.key().as_ref()],
        bump = auction.bump
    )]
    pub auction: Account<'info, Auction>,

    #[account(
        mut,
        has_one = house @ AuctionError::InvalidHouse,
        seeds = [TICKET_SEED, auction.key().as_ref(), bidder.key().as_ref()],
        bump = ticket.bump,
    )]
    pub ticket: Account<'info, Ticket>,

    #[account(seeds = [HOUSE_SEED, house.seed.to_le_bytes().as_ref()], bump = house.bump)]
    pub house: Account<'info, House>,
}
