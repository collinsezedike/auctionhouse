use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct Ticket {
    pub bump: u8,
    pub house: Pubkey,
    pub bidder: Pubkey,
}

impl Ticket {
    pub const SPACE: usize = 8 + Ticket::INIT_SPACE;
}
