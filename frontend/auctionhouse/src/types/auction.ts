export enum AuctionStatus {
  ACTIVE = 'active',
  ENDED = 'ended',
  SETTLED = 'settled',
  WITHDRAWN = 'withdrawn',
}

export interface Auction {
  openingBid: number
  ticketsSold: number
  address: string
  tickSize: number
  nftMint: string
  endTime: number
  status: AuctionStatus
  ticketPrice: number
  hasTicket: boolean
  seller: string
  highestBid: number | null
  highestBidder: string | null
}
