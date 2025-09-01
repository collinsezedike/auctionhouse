use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{AUCTION_SEED, HOUSE_SEED, TICKET_SEED, TREASURY_SEED},
    error::AuctionError,
    state::{Auction, House, Ticket},
};

pub fn _buy_ticket(ctx: Context<BuyTicket>) -> Result<()> {
    let ticket = &mut ctx.accounts.ticket;
    let auction = &mut ctx.accounts.auction;
    let bidder = &ctx.accounts.bidder;
    let house = &ctx.accounts.house;
    let treasury = &ctx.accounts.treasury;

    // Check if auction has ended
    let time_elasped = Clock::get()?.unix_timestamp - auction.created_at;
    require!(
        time_elasped < house.auction_duration,
        AuctionError::AuctionEnded
    );

    // 1. Pay for ticket
    let cpi_program = ctx.accounts.system_program.to_account_info();

    let cpi_accounts = Transfer {
        from: bidder.to_account_info(),
        to: treasury.to_account_info(),
    };

    let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);

    transfer(cpi_ctx, house.ticket_price)?;

    // 2. Initialize ticket account
    ticket.set_inner(Ticket {
        bump: ctx.bumps.ticket,
        house: house.key(),
        bidder: bidder.key(),
    });

    // 3. Increment the number of tickets sold
    auction.tickets_sold = auction
        .tickets_sold
        .checked_add(1)
        .ok_or(AuctionError::AuctionSoldOut)?;

    Ok(())
}

#[derive(Accounts)]
pub struct BuyTicket<'info> {
    #[account(mut)]
    pub bidder: Signer<'info>,

    #[account(
        has_one = house @ AuctionError::InvalidHouse,
        seeds = [AUCTION_SEED, auction.mint.key().as_ref(), auction.seller.key().as_ref()],
        bump = auction.bump
    )]
    pub auction: Account<'info, Auction>,

    #[account(
        init,
        payer = bidder,
        seeds = [TICKET_SEED, auction.key().as_ref(), bidder.key().as_ref()],
        bump,
        space = Ticket::SPACE
    )]
    pub ticket: Account<'info, Ticket>,

    #[account(seeds = [HOUSE_SEED, house.seed.to_le_bytes().as_ref()], bump = house.bump)]
    pub house: Account<'info, House>,

    #[account(mut, seeds = [TREASURY_SEED, house.key().as_ref()], bump = house.treasury_bump)]
    pub treasury: SystemAccount<'info>,

    pub system_program: Program<'info, System>,
}
