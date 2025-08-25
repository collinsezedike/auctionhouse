use anchor_lang::prelude::*;

use crate::{
    constants::{HOUSE_SEED, TREASURY_SEED},
    state::House,
};

pub fn _initialize_house(
    ctx: Context<InitializeHouse>,
    seed: u64,
    ticket_price: u64,
    gratuity_pct: u16,
    auction_duration: i64,
) -> Result<()> {
    ctx.accounts.house.set_inner(House {
        bump: ctx.bumps.house,
        treasury_bump: ctx.bumps.treasury,
        auction_duration,
        gratuity_pct,
        ticket_price,
        seed,
    });

    Ok(())
}

#[derive(Accounts)]
#[instruction(seed: u64)]
pub struct InitializeHouse<'info> {
    #[account(mut)]
    pub house_master: Signer<'info>,

    #[account(
        init,
        payer = house_master,
        seeds = [HOUSE_SEED, seed.to_le_bytes().as_ref()],
        bump,
        space = House::SPACE
    )]
    pub house: Account<'info, House>,

    #[account(seeds = [TREASURY_SEED, house.key().as_ref()], bump)]
    pub treasury: SystemAccount<'info>,

    pub system_program: Program<'info, System>,
}
