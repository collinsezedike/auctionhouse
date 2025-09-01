use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct Auction {
    pub bump: u8,
    pub opening_bid: u64,
    pub tickets_sold: u64,
    pub tick_size: u64,
    pub created_at: i64,
    pub mint: Pubkey,
    pub house: Pubkey,
    pub seller: Pubkey,
    pub highest_bid: Option<u64>,
    pub highest_bidder: Option<Pubkey>,
}

impl Auction {
    pub const SPACE: usize = 8 + Auction::INIT_SPACE;
}
