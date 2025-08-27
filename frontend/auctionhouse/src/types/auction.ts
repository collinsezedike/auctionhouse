export enum AuctionStatus {
  ACTIVE = 'active',
  ENDED = 'ended',
  SETTLED = 'settled',
  WITHDRAWN = 'withdrawn',
}

export interface Auction {
  id: string
  nftMint: string
  seller: string
  openingBid: number
  tickSize: number
  highestBid: number
  endTime: number
  status: AuctionStatus
  ticketPrice: number
  hasTicket: boolean
  highestBidder: string | null
  title: string
  description: string
}
