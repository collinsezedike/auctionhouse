use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::state::{Auction, Bid, House};

#[derive(Accounts)]
pub struct BuyTicket<'info> {
    #[account(mut)]
    pub bidder: Signer<'info>,

    #[account(
        seeds = [b"auction", auction.mint.key().as_ref(), auction.seller.key().as_ref()],
        bump = auction.bump
    )]
    pub auction: Account<'info, Auction>,

    #[account(
        init,
        payer = bidder,
        seeds = [b"bid", auction.key().as_ref(), bidder.key().as_ref()],
        bump,
        space = Bid::SPACE
    )]
    pub bid: Account<'info, Bid>,

    #[account(seeds = [b"house", house.seed.to_le_bytes().as_ref()], bump = house.bump)]
    pub house: Account<'info, House>,

    #[account(seeds = [b"treasury", house.key().as_ref()], bump = house.treasury_bump)]
    pub treasury: SystemAccount<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<BuyTicket>) -> Result<()> {
    let bid = &mut ctx.accounts.bid;
    let bidder = &ctx.accounts.bidder;
    let house = &ctx.accounts.house;
    let treasury = &ctx.accounts.treasury;

    // 1. Pay for ticket
    let cpi_program = ctx.accounts.system_program.to_account_info();

    let cpi_accounts = Transfer {
        from: bidder.to_account_info(),
        to: treasury.to_account_info(),
    };

    let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);

    transfer(cpi_ctx, house.ticket_price)?;

    // 2. Initialize Bid account
    bid.set_inner(Bid {
        bump: ctx.bumps.bid,
        amount: 0,
        bidder: bidder.key(),
    });

    Ok(())
}
