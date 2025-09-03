import React from 'react'
import { Auction } from '../types/auction'
import AuctionCard from './AuctionCard'

interface AuctionsListProps {
  auctions: Auction[]
  onBuyTicket: (auctionAddress: string) => void
  onBid: (auctionAddress: string, bidAmount: number) => void
  onSettle: (auctionAddress: string, nftMint: string) => void
  onWithdraw: (auctionAddress: string, nftMint: string) => void
}

const AuctionsList: React.FC<AuctionsListProps> = ({ auctions, onBuyTicket, onBid, onSettle, onWithdraw }) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Active Auctions</h2>
        <p className="text-gray-600">
          {auctions.length} auction{auctions.length !== 1 ? 's' : ''} available
        </p>
      </div>

      {auctions.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No auctions available</p>
          <p className="text-gray-400 mt-2">Initialize an auction to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {auctions.map((auction) => (
            <AuctionCard
              key={auction.address}
              auction={auction}
              onBuyTicket={onBuyTicket}
              onBid={onBid}
              onSettle={onSettle}
              onWithdraw={onWithdraw}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default AuctionsList
