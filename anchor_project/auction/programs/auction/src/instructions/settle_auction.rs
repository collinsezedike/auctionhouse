use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{
        close_account, transfer_checked, CloseAccount, Mint, Token, TokenAccount, TransferChecked,
    },
};

use crate::{
    constants::{AUCTION_SEED, HOUSE_SEED, TICKET_SEED, TREASURY_SEED},
    error::AuctionError,
    state::{Auction, House, Ticket},
};

pub fn _settle_auction(ctx: Context<SettleAuction>) -> Result<()> {
    let buyer = &ctx.accounts.buyer;
    let ticket = &ctx.accounts.ticket;
    let nft_mint = &ctx.accounts.nft_mint;
    let buyer_nft_ata = &ctx.accounts.buyer_nft_ata;
    let seller = &ctx.accounts.seller;
    let auction = &mut ctx.accounts.auction;
    let house = &ctx.accounts.house;
    let vault = &ctx.accounts.vault;

    let seeds = &[
        AUCTION_SEED,
        nft_mint.to_account_info().key.as_ref(),
        seller.to_account_info().key.as_ref(),
        &[auction.bump],
    ];
    let signer_seeds = &[&seeds[..]];

    // Check if auction has ended
    let time_elasped = Clock::get()?.unix_timestamp - auction.created_at;
    require!(
        time_elasped >= house.auction_duration,
        AuctionError::AuctionNotEnded
    );

    // Check if the buyer's ticket is the highest bidder
    require!(
        Some(ticket.key()) == auction.highest_bidder,
        AuctionError::NotHighestBidder
    );

    // 1. Pay seller
    let cpi_program = ctx.accounts.system_program.to_account_info();

    let cpi_accounts = Transfer {
        from: buyer.to_account_info(),
        to: seller.to_account_info(),
    };

    let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);

    transfer(cpi_ctx, auction.highest_bid.unwrap())?;

    // 2. Transfer the NFT to the buyer
    let cpi_program = ctx.accounts.token_program.to_account_info();

    let cpi_accounts = TransferChecked {
        from: vault.to_account_info(),
        mint: nft_mint.to_account_info(),
        to: buyer_nft_ata.to_account_info(),
        authority: auction.to_account_info(),
    };

    let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer_seeds);

    transfer_checked(cpi_ctx, vault.amount, nft_mint.decimals)?;

    // 3. Close the vault account
    let cpi_program = ctx.accounts.token_program.to_account_info();

    let cpi_accounts = CloseAccount {
        account: vault.to_account_info(),
        destination: seller.to_account_info(),
        authority: auction.to_account_info(),
    };

    let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer_seeds);

    close_account(cpi_ctx)?;

    // 4. Compensate the buyer
    let amount_realized = house.ticket_price * auction.tickets_sold;
    let compensation_amount = (amount_realized * (house.gratuity_pct as u64)) / 10000;

    let cpi_program = ctx.accounts.system_program.to_account_info();

    let cpi_accounts = Transfer {
        from: ctx.accounts.treasury.to_account_info(),
        to: buyer.to_account_info(),
    };

    let treasury_seeds = &[
        TREASURY_SEED,
        house.to_account_info().key.as_ref(),
        &[house.treasury_bump],
    ];
    let treasury_signer_seeds = &[&treasury_seeds[..]];

    let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, treasury_signer_seeds);

    transfer(cpi_ctx, compensation_amount)?;

    Ok(())
}

#[derive(Accounts)]
pub struct SettleAuction<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,

    #[account(mut)]
    /// CHECK: This is the NFT seller and will be validated in the seeds constraint
    pub seller: UncheckedAccount<'info>,

    #[account(
        mut,
        close = buyer,
        seeds = [TICKET_SEED, auction.key().as_ref(), buyer.key().as_ref()],
        bump = ticket.bump
    )]
    pub ticket: Account<'info, Ticket>,

    pub nft_mint: Account<'info, Mint>,

    #[account(
        init_if_needed,
        payer = buyer,
        associated_token::mint = nft_mint,
        associated_token::authority = buyer,
        associated_token::token_program = token_program
    )]
    pub buyer_nft_ata: Account<'info, TokenAccount>,

    #[account(
        mut,
        close = seller,
        seeds = [AUCTION_SEED, nft_mint.key().as_ref(), seller.key().as_ref()],
        bump = auction.bump
    )]
    pub auction: Account<'info, Auction>,

    #[account(
        mut,
        associated_token::mint = nft_mint,
        associated_token::authority = auction,
        associated_token::token_program = token_program
    )]
    pub vault: Account<'info, TokenAccount>,

    #[account(seeds = [HOUSE_SEED, house.seed.to_le_bytes().as_ref()], bump = house.bump)]
    pub house: Account<'info, House>,

    #[account(mut, seeds = [TREASURY_SEED, house.key().as_ref()], bump = house.treasury_bump)]
    pub treasury: SystemAccount<'info>,

    pub associated_token_program: Program<'info, AssociatedToken>,

    pub token_program: Program<'info, Token>,

    pub system_program: Program<'info, System>,
}
