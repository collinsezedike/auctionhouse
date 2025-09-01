use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{transfer_checked, Mint, Token, TokenAccount, TransferChecked},
};

use crate::{
    constants::{AUCTION_SEED, HOUSE_SEED},
    state::{Auction, House},
};

pub fn _initialize_auction(
    ctx: Context<InitializeAuction>,
    opening_bid: u64,
    tick_size: u64,
) -> Result<()> {
    let auction = &mut ctx.accounts.auction;
    let nft_mint = &ctx.accounts.nft_mint;
    let seller = &ctx.accounts.seller;
    let house = &ctx.accounts.house;
    let vault = &ctx.accounts.vault;
    let seller_nft_ata = &ctx.accounts.seller_nft_ata;

    // 1. Initialize Auction account
    auction.set_inner(Auction {
        bump: ctx.bumps.auction,
        tickets_sold: 0,
        opening_bid,
        tick_size,
        created_at: Clock::get()?.unix_timestamp,
        mint: nft_mint.key(),
        house: house.key(),
        seller: seller.key(),
        highest_bid: None,
        highest_bidder: None,
    });

    // 2. Transfer the NFT to the vault
    let cpi_program = ctx.accounts.token_program.to_account_info();

    let cpi_accounts = TransferChecked {
        from: seller_nft_ata.to_account_info(),
        mint: nft_mint.to_account_info(),
        to: vault.to_account_info(),
        authority: seller.to_account_info(),
    };

    let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);

    transfer_checked(cpi_ctx, seller_nft_ata.amount, nft_mint.decimals)?;

    Ok(())
}

#[derive(Accounts)]
pub struct InitializeAuction<'info> {
    #[account(mut)]
    pub seller: Signer<'info>,

    pub nft_mint: Account<'info, Mint>,

    #[account(
        mut,
        associated_token::mint = nft_mint,
        associated_token::authority = seller,
        associated_token::token_program = token_program
    )]
    pub seller_nft_ata: Account<'info, TokenAccount>,

    #[account(
        init,
        payer = seller,
        seeds = [AUCTION_SEED, nft_mint.key().as_ref(), seller.key().as_ref()],
        bump,
        space = Auction::SPACE
    )]
    pub auction: Account<'info, Auction>,

    #[account(
        init,
        payer = seller,
        associated_token::mint = nft_mint,
        associated_token::authority = auction,
        associated_token::token_program = token_program
    )]
    pub vault: Account<'info, TokenAccount>,

    #[account(seeds = [HOUSE_SEED, house.seed.to_le_bytes().as_ref()], bump = house.bump)]
    pub house: Account<'info, House>,

    pub associated_token_program: Program<'info, AssociatedToken>,

    pub token_program: Program<'info, Token>,

    pub system_program: Program<'info, System>,
}
