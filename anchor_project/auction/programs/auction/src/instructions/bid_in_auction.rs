use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{AUCTION_SEED, HOUSE_SEED, TICKET_SEED},
    state::{Auction, House, Ticket},
};

#[derive(Accounts)]
pub struct BidInAuction<'info> {
    #[account(mut)]
    pub bidder: Signer<'info>,

    #[account(
        mut,
        has_one = house, // @ return invalid house error here
        seeds = [AUCTION_SEED, auction.mint.key().as_ref(), auction.seller.key().as_ref()],
        bump = auction.bump
    )]
    pub auction: Account<'info, Auction>,

    #[account(
        mut,
        has_one = house, // @ return invalid house error here
        seeds = [TICKET_SEED, auction.key().as_ref(), bidder.key().as_ref()],
        bump = ticket.bump,
    )]
    pub ticket: Account<'info, Ticket>,

    #[account(seeds = [HOUSE_SEED, house.seed.to_le_bytes().as_ref()], bump = house.bump)]
    pub house: Account<'info, House>,
}

pub fn handler(ctx: Context<BidInAuction>, amount: u64) -> Result<()> {
    let ticket = &ctx.accounts.ticket;
    let auction = &mut ctx.accounts.auction;

    // 1. Bid amount checks
    match auction.highest_bid {
        // If no bid has been made previously, check if the bid amount is up to the starting bid
        None => assert!(amount >= auction.start_bid),
        // Otherwise, check if the bid amount is greater than the highest bid by at least the tick size
        Some(last_bid) => assert!(amount >= last_bid + auction.tick_size),
    }

    // 2. Update the auction account
    auction.highest_bid = Some(amount);
    auction.highest_bidder = Some(ticket.key()); // Store the ticket pubkey not the actual bidder pubkey

    Ok(())
}
