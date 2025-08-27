import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { IDL, AuctionProgram } from '../types/program'
import { PublicKey } from '@solana/web3.js'

const provider = anchor.AnchorProvider.env()
anchor.setProvider(provider)
const program: Program<AuctionProgram> = new Program(IDL, provider)
const { programId } = program

export function getHouseAddress(houseSeed: anchor.BN): PublicKey {
  const [housePDA] = PublicKey.findProgramAddressSync([Buffer.from('house'), houseSeed.toBuffer('le', 8)], programId)
  return housePDA
}

export function getTreasuryAddress(housePDA: PublicKey): PublicKey {
  const [treasury] = PublicKey.findProgramAddressSync([Buffer.from('treasury'), housePDA.toBuffer()], programId)
  return treasury
}

export function getAuctionAddress(nftMint: PublicKey, seller: PublicKey): PublicKey {
  const [auctionPDA] = PublicKey.findProgramAddressSync(
    [Buffer.from('auction'), nftMint.toBuffer(), seller.toBuffer()],
    programId,
  )
  return auctionPDA
}

export function getTicketAddress(auction: PublicKey, bidder: PublicKey): PublicKey {
  const [ticketPDA] = PublicKey.findProgramAddressSync(
    [Buffer.from('ticket'), auction.toBuffer(), bidder.toBuffer()],
    programId,
  )
  return ticketPDA
}
