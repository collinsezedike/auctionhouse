use anchor_lang::prelude::*;

use crate::state::House;

#[derive(Accounts)]
#[instruction(seed: u64)]
pub struct InitializeHouse<'info> {
    #[account(mut)]
    pub house_master: Signer<'info>,

    #[account(
        init,
        payer = house_master,
        seeds = [b"house", seed.to_le_bytes().as_ref()],
        bump,
        space = House::SPACE
    )]
    pub house: Account<'info, House>,

    #[account(seeds = [b"treasury", house.key().as_ref()], bump)]
    pub treasury: SystemAccount<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<InitializeHouse>,
    seed: u64,
    ticket_price: u64,
    gratuity_pct: u16,
) -> Result<()> {
    ctx.accounts.house.set_inner(House {
        bump: ctx.bumps.house,
        treasury_bump: ctx.bumps.treasury,
        ticket_price,
        gratuity_pct,
        seed,
    });

    Ok(())
}
