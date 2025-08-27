import { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import AuctionsList from './components/AuctionsList';
import InitializeAuctionForm from './components/InitializeAuctionForm';
import { Auction, AuctionStatus } from './types/auction';

function App() {
  const [currentPage, setCurrentPage] = useState<'auctions' | 'initialize'>('auctions');
  const [auctions, setAuctions] = useState<Auction[]>([]);

  // Mock data initialization
  useEffect(() => {
    const mockAuctions: Auction[] = [
      {
        id: '1',
        nftMint: 'NFT123456789',
        seller: 'seller1_address',
        openingBid: 1,
        tickSize: 0.5,
        highestBid: 1.5,
        endTime: Date.now() + 300000, // 5 minutes from now
        status: AuctionStatus.ACTIVE,
        ticketPrice: 0.001,
        hasTicket: false,
        highestBidder: 'bidder1_address',
        title: 'Digital Art #001',
        description: 'Unique digital artwork'
      },
      {
        id: '2', 
        nftMint: 'NFT987654321',
        seller: 'seller2_address',
        openingBid: 2,
        tickSize: 0.1,
        highestBid: 2,
        endTime: Date.now() + 600000, // 10 minutes from now
        status: AuctionStatus.ACTIVE,
        ticketPrice: 0.002,
        hasTicket: false,
        highestBidder: null,
        title: 'Collectible Token #042',
        description: 'Rare collectible NFT'
      }
    ];
    setAuctions(mockAuctions);
  }, []);

  const handleInitializeAuction = (auctionData: Omit<Auction, 'id' | 'highestBid' | 'status' | 'hasTicket' | 'highestBidder'>) => {
    const newAuction: Auction = {
      ...auctionData,
      id: Date.now().toString(),
      highestBid: auctionData.openingBid,
      status: AuctionStatus.ACTIVE,
      hasTicket: false,
      highestBidder: null
    };
    
    setAuctions(prev => [newAuction, ...prev]);
    setCurrentPage('auctions');
  };

  const handleBuyTicket = (auctionId: string) => {
    setAuctions(prev => 
      prev.map(auction => 
        auction.id === auctionId 
          ? { ...auction, hasTicket: true }
          : auction
      )
    );
  };

  const handleBid = (auctionId: string, bidAmount: number, bidder: string) => {
    setAuctions(prev => 
      prev.map(auction => 
        auction.id === auctionId 
          ? { ...auction, highestBid: bidAmount, highestBidder: bidder }
          : auction
      )
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />
      
      <main className="container mx-auto px-4 py-8">
        {currentPage === 'auctions' ? (
          <AuctionsList 
            auctions={auctions}
            onBuyTicket={handleBuyTicket}
            onBid={handleBid}
          />
        ) : (
          <InitializeAuctionForm 
            onSubmit={handleInitializeAuction}
            onCancel={() => setCurrentPage('auctions')}
          />
        )}
      </main>
    </div>
  );
}

export default App;