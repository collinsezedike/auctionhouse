use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct House {
    pub bump: u8,
    pub treasury_bump: u8,
    pub gratuity_pct: u16,
    pub auction_duration: i64,
    pub ticket_price: u64,
    pub seed: u64,
}

impl House {
    pub const SPACE: usize = 8 + House::INIT_SPACE;
}
