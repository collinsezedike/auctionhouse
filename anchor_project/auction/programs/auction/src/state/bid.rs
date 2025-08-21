use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct Bid {
    pub bump: u8,
    pub amount: u64,
    pub bidder: Pubkey,
}

impl Bid {
    pub const SPACE: usize = 8 + Bid::INIT_SPACE;
}
