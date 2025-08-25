pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("8hTgE2LhjDmj7zyRDy3snJyipeBtX6HWztodZPSAxGhc");

#[program]
pub mod auction {
    use super::*;

    pub fn initialize_house(
        ctx: Context<InitializeHouse>,
        seed: u64,
        ticket_price: u64,
        gratuity_pct: u16,
        auction_duration: i64,
    ) -> Result<()> {
        initialize_house::handler(ctx, seed, ticket_price, gratuity_pct, auction_duration)
    }

    pub fn initialize_auction(
        ctx: Context<InitializeAuction>,
        opening_bid: u64,
        tick_size: u64,
    ) -> Result<()> {
        initialize_auction::handler(ctx, opening_bid, tick_size)
    }

    pub fn buy_ticket(ctx: Context<BuyTicket>) -> Result<()> {
        buy_ticket::handler(ctx)
    }

    pub fn bid_in_auction(ctx: Context<BidInAuction>, amount: u64) -> Result<()> {
        bid_in_auction::handler(ctx, amount)
    }
}
