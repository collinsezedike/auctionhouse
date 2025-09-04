import { useState, useEffect } from 'react'
import { useWalletModal } from '@solana/wallet-adapter-react-ui'
import { useWallet } from '@solana/wallet-adapter-react'
import { LAMPORTS_PER_SOL } from '@solana/web3.js'

import Navigation from './components/Navigation'
import AuctionsList from './components/AuctionsList'
import InitializeAuctionForm from './components/InitializeAuctionForm'
import { useProgram } from './components/hooks/useProgram'

import { Auction, AuctionStatus } from './types/auction'

import { getAllAuctionAccounts, getHouseAccountData, hasAuctionTicket } from './lib/helpers'
import { bidInAuction, buyTicket, initializeAuction, settleAuction, withdrawAuction } from './lib/instructions'

function App() {
  const [currentPage, setCurrentPage] = useState<'auctions' | 'initialize'>('auctions')

  const [auctions, setAuctions] = useState<Auction[]>([])

  const { connection, userPublicKey } = useProgram()
  const { signTransaction } = useWallet()

  const { setVisible } = useWalletModal()

  useEffect(() => {
    const getAllAuctions = async () => {
      const auctionAccounts = await getAllAuctionAccounts()
      const { auctionDuration, ticketPrice } = await getHouseAccountData()

      const auctions = await Promise.all(
        auctionAccounts.map(async ({ publicKey, account }) => {
          return {
            address: publicKey.toBase58(),
            ticketsSold: account.ticketsSold.toNumber(),
            openingBid: account.openingBid.toNumber() / LAMPORTS_PER_SOL,
            tickSize: account.tickSize.toNumber() / LAMPORTS_PER_SOL,
            nftMint: account.mint.toBase58(),
            seller: account.seller.toBase58(),
            highestBid: account.highestBid ? account.highestBid.toNumber() : null,
            highestBidder: account.highestBidder ? account.highestBidder.toBase58() : null,
            endTime: (account.createdAt.toNumber() + auctionDuration.toNumber()) * 1000,
            status: 'ACTIVE' as AuctionStatus,
            ticketPrice: ticketPrice.toNumber() / LAMPORTS_PER_SOL,
            hasTicket: !userPublicKey ? false : await hasAuctionTicket(publicKey, userPublicKey),
          }
        }),
      )

      // const mockAuctions: Auction[] = [
      //   {
      //     address: '1stAuctionPublicKey',
      //     nftMint: 'NFT123456789',
      //     openingBid: 1,
      //     tickSize: 0.5,
      //     highestBid: 1.5,
      //     endTime: Date.now() + 30000, // 30 seconds from now
      //     status: AuctionStatus.ACTIVE,
      //     ticketPrice: 0.001,
      //     hasTicket: false,
      //     highestBidder: null,
      //     seller: 'HpFMzpA7rFfCxxtC8FPjPRkdaxLRMVRMJVwAw1nHT3rV',
      //     ticketsSold: 0,
      //   },
      //   {
      //     address: '2ndAuctionPublicKey',
      //     nftMint: 'NFT987654321',
      //     openingBid: 2,
      //     tickSize: 0.1,
      //     highestBid: 2,
      //     endTime: Date.now() + 60000, // 1 minutes from now
      //     status: AuctionStatus.ACTIVE,
      //     ticketPrice: 0.002,
      //     hasTicket: false,
      //     highestBidder: null,
      //     seller: 'seller_address',
      //     ticketsSold: 0,
      //   },
      // ]

      setAuctions(auctions)
      // // auctions.push(...mockAuctions)
      // // setAuctions(auctions)
      // setAuctions(mockAuctions)
    }

    getAllAuctions()
  }, [])

  const handleInitializeAuction = async (auctionData: any) => {
    if (!userPublicKey) {
      setVisible(true)
      return
    }

    const { tx, auctionAddress } = await initializeAuction(
      auctionData.nftMint,
      userPublicKey.toString(),
      auctionData.openingBid * LAMPORTS_PER_SOL,
      auctionData.tickSize * LAMPORTS_PER_SOL,
    )
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
    tx.feePayer = userPublicKey

    // Wallet signs and sends
    if (!signTransaction) {
      alert('Wallet does not support signing transactions!')
      return
    }
    const signedTx = await signTransaction(tx)
    await connection.sendRawTransaction(signedTx.serialize())

    const { ticketPrice, auctionDuration } = await getHouseAccountData()

    const newAuction: Auction = {
      ...auctionData,
      address: auctionAddress,
      status: AuctionStatus.ACTIVE,
      hasTicket: false,
      highestBid: null,
      highestBidder: null,
      endTime: Date.now() + auctionDuration.toNumber() * 1000,
      nftMint: auctionData.nftMint,
      ticketPrice: ticketPrice.toNumber(),
      openingBid: auctionData.openingBid,
      tickSize: auctionData.tickSize,
    }

    setAuctions((prev) => [newAuction, ...prev])
    setCurrentPage('auctions')
  }

  const handleBuyTicket = async (auctionAddress: string) => {
    if (!userPublicKey) {
      setVisible(true)
      return
    }

    const { tx } = await buyTicket(auctionAddress, userPublicKey.toString())
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
    tx.feePayer = userPublicKey

    if (!signTransaction) {
      alert('Wallet does not support signing transactions!')
      return
    }

    const signedTx = await signTransaction(tx)
    await connection.sendRawTransaction(signedTx.serialize())

    setAuctions((prev) =>
      prev.map((auction) => (auction.address === auctionAddress ? { ...auction, hasTicket: true } : auction)),
    )
  }

  const handleBid = async (auctionAddress: string, bidAmount: number) => {
    if (!userPublicKey) {
      setVisible(true)
      return
    }

    const { tx } = await bidInAuction(auctionAddress, userPublicKey.toString(), bidAmount)
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
    tx.feePayer = userPublicKey

    if (!signTransaction) {
      alert('Wallet does not support signing transactions!')
      return
    }

    const signedTx = await signTransaction(tx)
    await connection.sendRawTransaction(signedTx.serialize())

    setAuctions((prev) =>
      prev.map((auction) =>
        auction.address === auctionAddress
          ? { ...auction, highestBid: bidAmount, highestBidder: userPublicKey.toString() }
          : auction,
      ),
    )
  }

  const handleSettleAuction = async (auctionAddress: string, nftMint: string) => {
    if (!userPublicKey) {
      setVisible(true)
      return
    }

    const { tx } = await settleAuction(auctionAddress, nftMint, userPublicKey.toString())
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
    tx.feePayer = userPublicKey

    if (!signTransaction) {
      alert('Wallet does not support signing transactions!')
      return
    }

    const signedTx = await signTransaction(tx)
    await connection.sendRawTransaction(signedTx.serialize())

    setAuctions((prev) => prev.filter((auction) => auction.address !== auctionAddress))
  }

  const handleWithdrawAuction = async (auctionAddress: string, nftMint: string) => {
    if (!userPublicKey) {
      setVisible(true)
      return
    }

    const { tx } = await withdrawAuction(auctionAddress, nftMint, userPublicKey.toString())
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
    tx.feePayer = userPublicKey

    if (!signTransaction) {
      alert('Wallet does not support signing transactions!')
      return
    }

    const signedTx = await signTransaction(tx)
    await connection.sendRawTransaction(signedTx.serialize())

    setAuctions((prev) => prev.filter((auction) => auction.address !== auctionAddress))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />

      <main className="container mx-auto px-4 py-8">
        {currentPage === 'auctions' ? (
          <AuctionsList
            auctions={auctions}
            onBuyTicket={handleBuyTicket}
            onBid={handleBid}
            onSettle={handleSettleAuction}
            onWithdraw={handleWithdrawAuction}
          />
        ) : (
          <InitializeAuctionForm onSubmit={handleInitializeAuction} onCancel={() => setCurrentPage('auctions')} />
        )}
      </main>
    </div>
  )
}

export default App
