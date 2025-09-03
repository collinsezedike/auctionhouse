// import React, { useState, useEffect } from 'react'
// import { ArrowLeft, Plus } from 'lucide-react'
// import { useWalletModal } from '@solana/wallet-adapter-react-ui'

// import { useProgram } from './hooks/useProgram'
// import { fetchAllUserNFTMints } from '../lib/helpers'
// import { Auction } from '../types/auction'

import React, { useState } from 'react'
import { ArrowLeft, Plus } from 'lucide-react'

import { Auction } from '../types/auction'

interface InitializeAuctionFormProps {
  onSubmit: (
    auction: Omit<
      Auction,
      'address' | 'status' | 'hasTicket' | 'highestBid' | 'highestBidder' | 'endTime' | 'ticketPrice'
    >,
  ) => void
  onCancel: () => void
}

const InitializeAuctionForm: React.FC<InitializeAuctionFormProps> = ({ onSubmit, onCancel }) => {
  // const { userPublicKey } = useProgram()
  // const { setVisible } = useWalletModal()

  // const [nfts, setNfts] = useState<String[]>([])

  // useEffect(() => {
  //   if (!userPublicKey) {
  //     setVisible(true)
  //     return
  //   }

  //   const fetchNfts = async () => {
  //     const userNFTMints = await fetchAllUserNFTMints(userPublicKey)
  //     setNfts(userNFTMints)
  //   }

  //   fetchNfts()
  // })

  const [formData, setFormData] = useState({
    nftMint: '',
    openingBid: '',
    tickSize: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.nftMint) {
      newErrors.nftMint = 'You must select an NFT'
    }

    const openingBid = parseFloat(formData.openingBid)
    if (!formData.openingBid || isNaN(openingBid) || openingBid <= 0) {
      newErrors.openingBid = 'Valid opening bid is required'
    }

    const tickSize = parseFloat(formData.tickSize)
    if (!formData.tickSize || isNaN(tickSize) || tickSize <= 0) {
      newErrors.tickSize = 'Valid tick size is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    const auctionData = {
      ticketsSold: 0,
      seller: 'seller_address',
      nftMint: formData.nftMint.trim(),
      openingBid: parseFloat(formData.openingBid),
      tickSize: parseFloat(formData.tickSize),
    }

    onSubmit(auctionData)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={onCancel}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Auctions</span>
        </button>

        <h2 className="text-3xl font-bold text-gray-900">Initialize Auction</h2>
        <p className="text-gray-600 mt-2">Create a new auction for your NFT</p>
      </div>

      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label htmlFor="nftMint" className="block text-sm font-medium text-gray-700 mb-2">
                NFT Mint Address *
              </label>
              <input
                type="text"
                id="nftMint"
                name="nftMint"
                value={formData.nftMint}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm ${
                  errors.nftMint ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter NFT mint address"
              />
              {errors.nftMint && <p className="text-red-500 text-sm mt-1">{errors.nftMint}</p>}
            </div>

            {/* <div className="md:col-span-2">
              <label htmlFor="nftMint" className="block text-sm font-medium text-gray-700 mb-2">
                NFT Mint Address *
              </label>

              <select
                id="nftMint"
                name="nftMint"
                value={formData.nftMint}
                disabled={nfts.length === 0}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm ${
                  errors.nftMint ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">-- Select an NFT --</option>

                {nfts.map((nft) => (
                  <option key={nft.toString()} value={nft.toString()}>
                    {' '}
                    {nft.toString()}{' '}
                  </option>
                ))}
              </select>

              {errors.nftMint && <p className="text-red-500 text-sm mt-1">{errors.nftMint}</p>}
            </div> */}

            <div>
              <label htmlFor="openingBid" className="block text-sm font-medium text-gray-700 mb-2">
                Opening Bid (SOL) *
              </label>
              <input
                type="number"
                id="openingBid"
                name="openingBid"
                step="0.1"
                min="0"
                value={formData.openingBid}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.openingBid ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="1.0"
              />
              {errors.openingBid && <p className="text-red-500 text-sm mt-1">{errors.openingBid}</p>}
            </div>

            <div>
              <label htmlFor="tickSize" className="block text-sm font-medium text-gray-700 mb-2">
                Tick Size (SOL) *
              </label>
              <input
                type="number"
                id="tickSize"
                name="tickSize"
                step="0.1"
                min="0"
                value={formData.tickSize}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.tickSize ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0.5"
              />
              {errors.tickSize && <p className="text-red-500 text-sm mt-1">{errors.tickSize}</p>}
            </div>
          </div>

          <div className="flex space-x-4 pt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-100 text-gray-700 hover:bg-gray-200 py-3 px-4 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white hover:bg-blue-700 py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Initialize Auction</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default InitializeAuctionForm
