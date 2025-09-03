import * as anchor from '@coral-xyz/anchor'
import { PublicKey, Transaction } from '@solana/web3.js'
import { getAssociatedTokenAddress } from '@solana/spl-token'

import {
  program,
  getTicketAddress,
  getAuctionAddress,
  HOUSE_ADDRESS,
  TREASURY_ADDRESS,
  SYSTEM_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from '../lib/helpers'

export async function initializeAuction(nftMint: string, user: string, openingBid: number, tickSize: number) {
  const nftMintPubkey = new PublicKey(nftMint)
  const userPubkey = new PublicKey(user)

  const auction = getAuctionAddress(nftMintPubkey, userPubkey)
  const vault = await getAssociatedTokenAddress(nftMintPubkey, HOUSE_ADDRESS, true)
  const sellerNftAta = await getAssociatedTokenAddress(nftMintPubkey, userPubkey)

  const openingBidBN = new anchor.BN(openingBid)
  const tickSizeBN = new anchor.BN(tickSize)

  const tx = new Transaction().add(
    await program.methods
      .initializeAuction(openingBidBN, tickSizeBN)
      .accountsStrict({
        seller: userPubkey,
        sellerNftAta: sellerNftAta,
        nftMint: nftMintPubkey,
        auction,
        vault,
        house: HOUSE_ADDRESS,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SYSTEM_PROGRAM_ID,
      })
      .instruction(),
  )

  return { tx, auctionAddress: auction }
}

export async function buyTicket(auction: string, user: string) {
  const auctionPubkey = new PublicKey(auction)
  const userPubkey = new PublicKey(user)

  const userTicket = getTicketAddress(auctionPubkey, userPubkey)

  const tx = new Transaction().add(
    await program.methods
      .buyTicket()
      .accountsStrict({
        bidder: userPubkey,
        ticket: userTicket,
        auction: auctionPubkey,
        house: HOUSE_ADDRESS,
        treasury: TREASURY_ADDRESS,
        systemProgram: SYSTEM_PROGRAM_ID,
      })
      .instruction(),
  )

  return { tx }
}

export async function bidInAuction(auction: string, user: string, bidAmount: number) {
  const bidAmountBN = new anchor.BN(bidAmount)
  const auctionPubkey = new PublicKey(auction)
  const userPubkey = new PublicKey(user)

  const userTicket = getTicketAddress(auctionPubkey, userPubkey)

  const tx = new Transaction().add(
    await program.methods
      .bidInAuction(bidAmountBN)
      .accountsStrict({
        bidder: userPubkey,
        ticket: userTicket,
        auction: auctionPubkey,
        house: HOUSE_ADDRESS,
      })
      .instruction(),
  )

  return { tx }
}

export async function settleAuction(auction: string, nftMint: string, user: string) {
  const nftMintPubkey = new PublicKey(nftMint)
  const userPubkey = new PublicKey(user)
  const auctionPubkey = new PublicKey(auction)

  const userTicket = getTicketAddress(auctionPubkey, userPubkey)
  const vault = await getAssociatedTokenAddress(nftMintPubkey, HOUSE_ADDRESS, true)
  const buyerNftAta = await getAssociatedTokenAddress(nftMintPubkey, userPubkey)

  const tx = new Transaction().add(
    await program.methods
      .settleAuction()
      .accountsStrict({
        buyer: userPubkey,
        ticket: userTicket,
        seller: userPubkey,
        buyerNftAta: buyerNftAta,
        vault: vault,
        nftMint: nftMintPubkey,
        auction: auctionPubkey,
        house: HOUSE_ADDRESS,
        treasury: TREASURY_ADDRESS,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SYSTEM_PROGRAM_ID,
      })
      .instruction(),
  )

  return { tx }
}

export async function withdrawAuction(auction: string, nftMint: string, user: string) {
  const nftMintPubkey = new PublicKey(nftMint)
  const userPubkey = new PublicKey(user)
  const auctionPubkey = new PublicKey(auction)

  const vault = await getAssociatedTokenAddress(nftMintPubkey, HOUSE_ADDRESS, true)
  const sellerNftAta = await getAssociatedTokenAddress(nftMintPubkey, userPubkey)

  const tx = new Transaction().add(
    await program.methods
      .withdrawAuction()
      .accountsStrict({
        seller: userPubkey,
        sellerNftAta: sellerNftAta,
        vault: vault,
        nftMint: nftMintPubkey,
        auction: auctionPubkey,
        house: HOUSE_ADDRESS,
        treasury: TREASURY_ADDRESS,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SYSTEM_PROGRAM_ID,
      })
      .instruction(),
  )

  return { tx }
}
