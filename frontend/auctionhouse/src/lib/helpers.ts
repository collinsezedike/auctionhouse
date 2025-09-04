import * as anchor from '@coral-xyz/anchor'
import { IDL, AuctionProgram } from '../types/program'
import { clusterApiUrl, Connection, PublicKey, SystemProgram } from '@solana/web3.js'
import { TOKEN_PROGRAM_ID } from '@solana/spl-token'

const house_env = import.meta.env.VITE_HOUSE_ADDRESS
const treasury_env = import.meta.env.VITE_TREASURY_ADDRESS

if (!house_env?.trim() || !treasury_env?.trim()) {
  throw Error('Missing environment variables')
}

const connection = new Connection(clusterApiUrl('devnet'), { commitment: 'confirmed' })
export const program = new anchor.Program<AuctionProgram>(IDL, { connection })

export const AUCTION_PROGRAM_ID = new PublicKey(program.programId)
export const HOUSE_ADDRESS = new PublicKey(house_env)
export const TREASURY_ADDRESS = new PublicKey(treasury_env)

export const SYSTEM_PROGRAM_ID = SystemProgram.programId
export { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID } from '@solana/spl-token'

export async function getHouseAccountData() {
  return await program.account.house.fetch(HOUSE_ADDRESS)
}

export async function getAllAuctionAccounts() {
  return await program.account.auction.all()
}

export async function hasAuctionTicket(auction: PublicKey, user: PublicKey): Promise<boolean> {
  const userTicket = getTicketAddress(auction, user)
  return (await program.account.ticket.fetch(userTicket)) ? true : false
}

export async function isUserHighestBidder(auction: string, user: string): Promise<boolean> {
  const auctionPubKey = new PublicKey(auction)
  const userPubKey = new PublicKey(user)
  const userTicket = getTicketAddress(auctionPubKey, userPubKey)
  const auctionAccountData = await program.account.auction.fetch(auctionPubKey)
  if (!auctionAccountData.highestBidder) return false
  return auctionAccountData.highestBidder.toString() === userTicket.toString()
}

export function getAuctionAddress(nftMint: PublicKey, seller: PublicKey): PublicKey {
  const [auctionPDA] = PublicKey.findProgramAddressSync(
    [Buffer.from('auction'), nftMint.toBuffer(), seller.toBuffer()],
    AUCTION_PROGRAM_ID,
  )
  return auctionPDA
}

export function getTicketAddress(auction: PublicKey, user: PublicKey): PublicKey {
  const [ticketPDA] = PublicKey.findProgramAddressSync(
    [Buffer.from('ticket'), auction.toBuffer(), user.toBuffer()],
    AUCTION_PROGRAM_ID,
  )
  return ticketPDA
}

export async function fetchAllUserNFTMints(userPubKey: PublicKey) {
  const tokenAccounts = await connection.getParsedTokenAccountsByOwner(userPubKey, {
    programId: new PublicKey(TOKEN_PROGRAM_ID),
  })

  const nftAccounts = tokenAccounts.value.filter(
    (acc) =>
      acc.account.data.parsed.info.tokenAmount.uiAmount === 1 &&
      acc.account.data.parsed.info.tokenAmount.decimals === 0,
  )

  const nftMints = nftAccounts.map((acc) => acc.pubkey.toString())

  return nftMints
}
