import React, { useState, useEffect } from 'react'
import { BanknoteArrowUp, Clock, Gavel, RotateCcw, Ticket, User } from 'lucide-react'
import { useWallet } from '@solana/wallet-adapter-react'

import { Auction } from '../types/auction'
import { isUserHighestBidder } from '../lib/helpers'

interface AuctionCardProps {
  auction: Auction
  onBuyTicket: (auctionAddress: string) => void
  onBid: (auctionAddress: string, bidAmount: number) => void
  onSettle: (auctionAddress: string, nftMint: string) => void
  onWithdraw: (auctionAddress: string, nftMint: string) => void
}

const AuctionCard: React.FC<AuctionCardProps> = ({ auction, onBuyTicket, onBid, onSettle, onWithdraw }) => {
  const [bidAmount, setBidAmount] = useState<string>('')
  const [isHighestBidder, setIsHighestBidder] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState<string>('')
  const [isExpired, setIsExpired] = useState(false)
  const { publicKey } = useWallet()

  const checkHighestBidder = async () => {
    if (!publicKey) {
      return setIsHighestBidder(false)
    }
    const highestBidderValue = await isUserHighestBidder(auction.address, publicKey.toString())
    setIsHighestBidder(highestBidderValue)
  }
  useEffect(() => {
    checkHighestBidder()
  }, [])

  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now()
      const remaining = auction.endTime - now

      if (remaining <= 0) {
        setTimeRemaining('Ended')
        setIsExpired(true)
      } else {
        const minutes = Math.floor(remaining / 60000)
        const seconds = Math.floor((remaining % 60000) / 1000)
        setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`)
        setIsExpired(false)
      }
    }

    updateTimer()
    const timer = setInterval(updateTimer, 1000)

    return () => clearInterval(timer)
  }, [auction.endTime])

  const minBidAmount = auction.highestBid ? auction.highestBid + auction.tickSize : auction.openingBid

  const handleBid = () => {
    const amount = parseFloat(bidAmount)

    if (amount > minBidAmount) {
      onBid(auction.address, amount)
      setBidAmount('')
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          {/* <h3 className="text-lg font-semibold text-gray-900 truncate">{auction.title}</h3> */}
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              isExpired ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
            }`}
          >
            {isExpired ? 'Ended' : 'Active'}
          </span>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Current Bid</span>
            <span className="font-semibold text-gray-900">{auction.highestBid} SOL</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Tick Size</span>
            <span className="text-gray-700">{auction.tickSize} SOL</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500 flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Time Left
            </span>
            <span className={`font-medium ${isExpired ? 'text-red-600' : 'text-blue-600'}`}>{timeRemaining}</span>
          </div>

          {auction.highestBidder && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500 flex items-center">
                <User className="h-3 w-3 mr-1" />
                Top Bidder
              </span>
              <span className="text-gray-700 font-mono text-xs">{auction.highestBidder.slice(0, 8)}...</span>
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-4">
          {isExpired && (
            <>
              {isHighestBidder ? (
                <button
                  onClick={() => {
                    if (!publicKey) return
                    onSettle(auction.address, auction.nftMint)
                  }}
                  className="w-full bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center space-x-2 py-2 px-3 rounded-lg font-medium transition-colors mb-3"
                >
                  <BanknoteArrowUp className="h-4 w-4" />
                  <span>Settle Auction</span>
                </button>
              ) : auction.seller === publicKey?.toString() ? (
                <button
                  onClick={() => {
                    if (!publicKey) return
                    onWithdraw(auction.address, auction.nftMint)
                  }}
                  className="w-full bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center space-x-2 py-2 px-3 rounded-lg font-medium transition-colors mb-3"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Withdraw Auction</span>
                </button>
              ) : null}
            </>
          )}

          {!auction.hasTicket && !isExpired && (
            <button
              onClick={() => {
                if (publicKey == undefined) return
                onBuyTicket(auction.address)
              }}
              className="w-full bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center space-x-2 py-2 px-3 rounded-lg font-medium transition-colors mb-3"
            >
              <Ticket className="h-4 w-4" />
              <span>Buy Ticket ({auction.ticketPrice} SOL)</span>
            </button>
          )}

          {auction.hasTicket && !isExpired && (
            <div className="space-y-3">
              <div className="flex items-center text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                <Ticket className="h-4 w-4 mr-2" />
                <span>Ticket purchased - You can bid!</span>
              </div>

              <div className="flex space-x-2">
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder={`Min: ${minBidAmount}`}
                  step={auction.tickSize}
                  min={minBidAmount}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={handleBid}
                  disabled={!bidAmount || parseFloat(bidAmount) < minBidAmount}
                  className="bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-1"
                >
                  <Gavel className="h-4 w-4" />
                  <span>Bid</span>
                </button>
              </div>
            </div>
          )}

          {isExpired && (
            <div className="text-center py-2 text-gray-500">
              <span>Auction has ended</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AuctionCard
