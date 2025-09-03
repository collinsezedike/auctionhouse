import React from 'react';
import { Plus, Gavel } from 'lucide-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

interface NavigationProps {
  currentPage: 'auctions' | 'initialize';
  onNavigate: (page: 'auctions' | 'initialize') => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate }) => {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div 
            className="flex items-center space-x-2 cursor-pointer hover:text-blue-600 transition-colors"
            onClick={() => onNavigate('auctions')}
          >
            <Gavel className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-semibold text-gray-900">Auction House</h1>
          </div>
          <div className='flex gap-4'>
          <button
            onClick={() => onNavigate('initialize')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              currentPage === 'initialize'
              ? 'bg-blue-600 text-white'
              : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
            }`}
            >
            <Plus className="h-4 w-4" />
            <span>Initialize Auction</span>
          </button>
          <WalletMultiButton />
            </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;