export type AuctionProgram = {
  address: '8hTgE2LhjDmj7zyRDy3snJyipeBtX6HWztodZPSAxGhc'
  metadata: {
    name: 'auction'
    version: '0.1.0'
    spec: '0.1.0'
    description: 'Created with Anchor'
  }
  instructions: [
    {
      name: 'bidInAuction'
      discriminator: [125, 170, 211, 11, 233, 127, 127, 249]
      accounts: [
        {
          name: 'bidder'
          writable: true
          signer: true
        },
        {
          name: 'auction'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [97, 117, 99, 116, 105, 111, 110]
              },
              {
                kind: 'account'
                path: 'auction.mint'
                account: 'auction'
              },
              {
                kind: 'account'
                path: 'auction.seller'
                account: 'auction'
              },
            ]
          }
        },
        {
          name: 'ticket'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [116, 105, 99, 107, 101, 116]
              },
              {
                kind: 'account'
                path: 'auction'
              },
              {
                kind: 'account'
                path: 'bidder'
              },
            ]
          }
        },
        {
          name: 'house'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [104, 111, 117, 115, 101]
              },
              {
                kind: 'account'
                path: 'house.seed'
                account: 'house'
              },
            ]
          }
          relations: ['auction', 'ticket']
        },
      ]
      args: [
        {
          name: 'amount'
          type: 'u64'
        },
      ]
    },
    {
      name: 'buyTicket'
      discriminator: [11, 24, 17, 193, 168, 116, 164, 169]
      accounts: [
        {
          name: 'bidder'
          writable: true
          signer: true
        },
        {
          name: 'auction'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [97, 117, 99, 116, 105, 111, 110]
              },
              {
                kind: 'account'
                path: 'auction.mint'
                account: 'auction'
              },
              {
                kind: 'account'
                path: 'auction.seller'
                account: 'auction'
              },
            ]
          }
        },
        {
          name: 'ticket'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [116, 105, 99, 107, 101, 116]
              },
              {
                kind: 'account'
                path: 'auction'
              },
              {
                kind: 'account'
                path: 'bidder'
              },
            ]
          }
        },
        {
          name: 'house'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [104, 111, 117, 115, 101]
              },
              {
                kind: 'account'
                path: 'house.seed'
                account: 'house'
              },
            ]
          }
          relations: ['auction']
        },
        {
          name: 'treasury'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [116, 114, 101, 97, 115, 117, 114, 121]
              },
              {
                kind: 'account'
                path: 'house'
              },
            ]
          }
        },
        {
          name: 'systemProgram'
          address: '11111111111111111111111111111111'
        },
      ]
      args: []
    },
    {
      name: 'initializeAuction'
      discriminator: [37, 10, 117, 197, 208, 88, 117, 62]
      accounts: [
        {
          name: 'seller'
          writable: true
          signer: true
        },
        {
          name: 'nftMint'
        },
        {
          name: 'sellerNftAta'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'account'
                path: 'seller'
              },
              {
                kind: 'account'
                path: 'tokenProgram'
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
            ]
            program: {
              kind: 'const'
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ]
            }
          }
        },
        {
          name: 'auction'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [97, 117, 99, 116, 105, 111, 110]
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
              {
                kind: 'account'
                path: 'seller'
              },
            ]
          }
        },
        {
          name: 'vault'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'account'
                path: 'auction'
              },
              {
                kind: 'account'
                path: 'tokenProgram'
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
            ]
            program: {
              kind: 'const'
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ]
            }
          }
        },
        {
          name: 'house'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [104, 111, 117, 115, 101]
              },
              {
                kind: 'account'
                path: 'house.seed'
                account: 'house'
              },
            ]
          }
        },
        {
          name: 'associatedTokenProgram'
          address: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'
        },
        {
          name: 'tokenProgram'
          address: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
        },
        {
          name: 'systemProgram'
          address: '11111111111111111111111111111111'
        },
      ]
      args: [
        {
          name: 'openingBid'
          type: 'u64'
        },
        {
          name: 'tickSize'
          type: 'u64'
        },
      ]
    },
    {
      name: 'initializeHouse'
      discriminator: [180, 46, 86, 125, 135, 107, 214, 28]
      accounts: [
        {
          name: 'houseMaster'
          writable: true
          signer: true
        },
        {
          name: 'house'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [104, 111, 117, 115, 101]
              },
              {
                kind: 'arg'
                path: 'seed'
              },
            ]
          }
        },
        {
          name: 'treasury'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [116, 114, 101, 97, 115, 117, 114, 121]
              },
              {
                kind: 'account'
                path: 'house'
              },
            ]
          }
        },
        {
          name: 'systemProgram'
          address: '11111111111111111111111111111111'
        },
      ]
      args: [
        {
          name: 'seed'
          type: 'u64'
        },
        {
          name: 'ticketPrice'
          type: 'u64'
        },
        {
          name: 'gratuityPct'
          type: 'u16'
        },
        {
          name: 'auctionDuration'
          type: 'i64'
        },
      ]
    },
    {
      name: 'settleAuction'
      discriminator: [246, 196, 183, 98, 222, 139, 46, 133]
      accounts: [
        {
          name: 'buyer'
          writable: true
          signer: true
        },
        {
          name: 'seller'
          writable: true
        },
        {
          name: 'ticket'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [116, 105, 99, 107, 101, 116]
              },
              {
                kind: 'account'
                path: 'auction'
              },
              {
                kind: 'account'
                path: 'buyer'
              },
            ]
          }
        },
        {
          name: 'nftMint'
        },
        {
          name: 'buyerNftAta'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'account'
                path: 'buyer'
              },
              {
                kind: 'account'
                path: 'tokenProgram'
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
            ]
            program: {
              kind: 'const'
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ]
            }
          }
        },
        {
          name: 'auction'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [97, 117, 99, 116, 105, 111, 110]
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
              {
                kind: 'account'
                path: 'seller'
              },
            ]
          }
        },
        {
          name: 'vault'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'account'
                path: 'auction'
              },
              {
                kind: 'account'
                path: 'tokenProgram'
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
            ]
            program: {
              kind: 'const'
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ]
            }
          }
        },
        {
          name: 'house'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [104, 111, 117, 115, 101]
              },
              {
                kind: 'account'
                path: 'house.seed'
                account: 'house'
              },
            ]
          }
        },
        {
          name: 'treasury'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [116, 114, 101, 97, 115, 117, 114, 121]
              },
              {
                kind: 'account'
                path: 'house'
              },
            ]
          }
        },
        {
          name: 'associatedTokenProgram'
          address: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'
        },
        {
          name: 'tokenProgram'
          address: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
        },
        {
          name: 'systemProgram'
          address: '11111111111111111111111111111111'
        },
      ]
      args: []
    },
    {
      name: 'withdrawAuction'
      discriminator: [28, 62, 212, 145, 245, 168, 252, 26]
      accounts: [
        {
          name: 'seller'
          writable: true
          signer: true
        },
        {
          name: 'nftMint'
        },
        {
          name: 'sellerNftAta'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'account'
                path: 'seller'
              },
              {
                kind: 'account'
                path: 'tokenProgram'
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
            ]
            program: {
              kind: 'const'
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ]
            }
          }
        },
        {
          name: 'auction'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [97, 117, 99, 116, 105, 111, 110]
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
              {
                kind: 'account'
                path: 'seller'
              },
            ]
          }
        },
        {
          name: 'vault'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'account'
                path: 'auction'
              },
              {
                kind: 'account'
                path: 'tokenProgram'
              },
              {
                kind: 'account'
                path: 'nftMint'
              },
            ]
            program: {
              kind: 'const'
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ]
            }
          }
        },
        {
          name: 'house'
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [104, 111, 117, 115, 101]
              },
              {
                kind: 'account'
                path: 'house.seed'
                account: 'house'
              },
            ]
          }
        },
        {
          name: 'treasury'
          writable: true
          pda: {
            seeds: [
              {
                kind: 'const'
                value: [116, 114, 101, 97, 115, 117, 114, 121]
              },
              {
                kind: 'account'
                path: 'house'
              },
            ]
          }
        },
        {
          name: 'associatedTokenProgram'
          address: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'
        },
        {
          name: 'tokenProgram'
          address: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
        },
        {
          name: 'systemProgram'
          address: '11111111111111111111111111111111'
        },
      ]
      args: []
    },
  ]
  accounts: [
    {
      name: 'auction'
      discriminator: [218, 94, 247, 242, 126, 233, 131, 81]
    },
    {
      name: 'house'
      discriminator: [21, 145, 94, 109, 254, 199, 210, 151]
    },
    {
      name: 'ticket'
      discriminator: [41, 228, 24, 165, 78, 90, 235, 200]
    },
  ]
  errors: [
    {
      code: 6000
      name: 'invalidHouse'
      msg: 'Invalid house account provided'
    },
    {
      code: 6001
      name: 'auctionSoldOut'
      msg: 'Maximum number of auction tickets sold already'
    },
    {
      code: 6002
      name: 'bidBelowStartingBid'
      msg: "Bid amount is below the auction's starting bid"
    },
    {
      code: 6003
      name: 'bidIncrementTooSmall'
      msg: 'Bid amount does not meet the minimum tick size increment'
    },
    {
      code: 6004
      name: 'auctionEnded'
      msg: 'The auction has already ended'
    },
    {
      code: 6005
      name: 'auctionNotEnded'
      msg: 'The auction has not ended'
    },
    {
      code: 6006
      name: 'notHighestBidder'
      msg: 'Only the highest bidder can settle this auction'
    },
    {
      code: 6007
      name: 'auctionHasBids'
      msg: 'Cannot withdraw an auction that already has active bids'
    },
  ]
  types: [
    {
      name: 'auction'
      type: {
        kind: 'struct'
        fields: [
          {
            name: 'bump'
            type: 'u8'
          },
          {
            name: 'openingBid'
            type: 'u64'
          },
          {
            name: 'ticketsSold'
            type: 'u64'
          },
          {
            name: 'tickSize'
            type: 'u64'
          },
          {
            name: 'createdAt'
            type: 'i64'
          },
          {
            name: 'mint'
            type: 'pubkey'
          },
          {
            name: 'house'
            type: 'pubkey'
          },
          {
            name: 'seller'
            type: 'pubkey'
          },
          {
            name: 'highestBid'
            type: {
              option: 'u64'
            }
          },
          {
            name: 'highestBidder'
            type: {
              option: 'pubkey'
            }
          },
        ]
      }
    },
    {
      name: 'house'
      type: {
        kind: 'struct'
        fields: [
          {
            name: 'bump'
            type: 'u8'
          },
          {
            name: 'treasuryBump'
            type: 'u8'
          },
          {
            name: 'gratuityPct'
            type: 'u16'
          },
          {
            name: 'auctionDuration'
            type: 'i64'
          },
          {
            name: 'ticketPrice'
            type: 'u64'
          },
          {
            name: 'seed'
            type: 'u64'
          },
        ]
      }
    },
    {
      name: 'ticket'
      type: {
        kind: 'struct'
        fields: [
          {
            name: 'bump'
            type: 'u8'
          },
          {
            name: 'house'
            type: 'pubkey'
          },
          {
            name: 'bidder'
            type: 'pubkey'
          },
        ]
      }
    },
  ]
  constants: [
    {
      name: 'houseSeed'
      type: 'bytes'
      value: '[104, 111, 117, 115, 101]'
    },
  ]
}

export const IDL = {
  address: '8hTgE2LhjDmj7zyRDy3snJyipeBtX6HWztodZPSAxGhc',
  metadata: {
    name: 'auction',
    version: '0.1.0',
    spec: '0.1.0',
    description: 'Created with Anchor',
  },
  instructions: [
    {
      name: 'bid_in_auction',
      discriminator: [125, 170, 211, 11, 233, 127, 127, 249],
      accounts: [
        {
          name: 'bidder',
          writable: true,
          signer: true,
        },
        {
          name: 'auction',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [97, 117, 99, 116, 105, 111, 110],
              },
              {
                kind: 'account',
                path: 'auction.mint',
                account: 'Auction',
              },
              {
                kind: 'account',
                path: 'auction.seller',
                account: 'Auction',
              },
            ],
          },
        },
        {
          name: 'ticket',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [116, 105, 99, 107, 101, 116],
              },
              {
                kind: 'account',
                path: 'auction',
              },
              {
                kind: 'account',
                path: 'bidder',
              },
            ],
          },
        },
        {
          name: 'house',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [104, 111, 117, 115, 101],
              },
              {
                kind: 'account',
                path: 'house.seed',
                account: 'House',
              },
            ],
          },
          relations: ['auction', 'ticket'],
        },
      ],
      args: [
        {
          name: 'amount',
          type: 'u64',
        },
      ],
    },
    {
      name: 'buy_ticket',
      discriminator: [11, 24, 17, 193, 168, 116, 164, 169],
      accounts: [
        {
          name: 'bidder',
          writable: true,
          signer: true,
        },
        {
          name: 'auction',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [97, 117, 99, 116, 105, 111, 110],
              },
              {
                kind: 'account',
                path: 'auction.mint',
                account: 'Auction',
              },
              {
                kind: 'account',
                path: 'auction.seller',
                account: 'Auction',
              },
            ],
          },
        },
        {
          name: 'ticket',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [116, 105, 99, 107, 101, 116],
              },
              {
                kind: 'account',
                path: 'auction',
              },
              {
                kind: 'account',
                path: 'bidder',
              },
            ],
          },
        },
        {
          name: 'house',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [104, 111, 117, 115, 101],
              },
              {
                kind: 'account',
                path: 'house.seed',
                account: 'House',
              },
            ],
          },
          relations: ['auction'],
        },
        {
          name: 'treasury',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [116, 114, 101, 97, 115, 117, 114, 121],
              },
              {
                kind: 'account',
                path: 'house',
              },
            ],
          },
        },
        {
          name: 'system_program',
          address: '11111111111111111111111111111111',
        },
      ],
      args: [],
    },
    {
      name: 'initialize_auction',
      discriminator: [37, 10, 117, 197, 208, 88, 117, 62],
      accounts: [
        {
          name: 'seller',
          writable: true,
          signer: true,
        },
        {
          name: 'nft_mint',
        },
        {
          name: 'seller_nft_ata',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'account',
                path: 'seller',
              },
              {
                kind: 'account',
                path: 'token_program',
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
            ],
            program: {
              kind: 'const',
              value: [
                140, 151, 37, 143, 78, 36, 137, 241, 187, 61, 16, 41, 20, 142, 13, 131, 11, 90, 19, 153, 218, 255, 16,
                132, 4, 142, 123, 216, 219, 233, 248, 89,
              ],
            },
          },
        },
        {
          name: 'auction',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [97, 117, 99, 116, 105, 111, 110],
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
              {
                kind: 'account',
                path: 'seller',
              },
            ],
          },
        },
        {
          name: 'vault',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'account',
                path: 'auction',
              },
              {
                kind: 'account',
                path: 'token_program',
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
            ],
            program: {
              kind: 'const',
              value: [
                140, 151, 37, 143, 78, 36, 137, 241, 187, 61, 16, 41, 20, 142, 13, 131, 11, 90, 19, 153, 218, 255, 16,
                132, 4, 142, 123, 216, 219, 233, 248, 89,
              ],
            },
          },
        },
        {
          name: 'house',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [104, 111, 117, 115, 101],
              },
              {
                kind: 'account',
                path: 'house.seed',
                account: 'House',
              },
            ],
          },
        },
        {
          name: 'associated_token_program',
          address: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
        },
        {
          name: 'token_program',
          address: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        },
        {
          name: 'system_program',
          address: '11111111111111111111111111111111',
        },
      ],
      args: [
        {
          name: 'opening_bid',
          type: 'u64',
        },
        {
          name: 'tick_size',
          type: 'u64',
        },
      ],
    },
    {
      name: 'initialize_house',
      discriminator: [180, 46, 86, 125, 135, 107, 214, 28],
      accounts: [
        {
          name: 'house_master',
          writable: true,
          signer: true,
        },
        {
          name: 'house',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [104, 111, 117, 115, 101],
              },
              {
                kind: 'arg',
                path: 'seed',
              },
            ],
          },
        },
        {
          name: 'treasury',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [116, 114, 101, 97, 115, 117, 114, 121],
              },
              {
                kind: 'account',
                path: 'house',
              },
            ],
          },
        },
        {
          name: 'system_program',
          address: '11111111111111111111111111111111',
        },
      ],
      args: [
        {
          name: 'seed',
          type: 'u64',
        },
        {
          name: 'ticket_price',
          type: 'u64',
        },
        {
          name: 'gratuity_pct',
          type: 'u16',
        },
        {
          name: 'auction_duration',
          type: 'i64',
        },
      ],
    },
    {
      name: 'settle_auction',
      discriminator: [246, 196, 183, 98, 222, 139, 46, 133],
      accounts: [
        {
          name: 'buyer',
          writable: true,
          signer: true,
        },
        {
          name: 'seller',
          writable: true,
        },
        {
          name: 'ticket',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [116, 105, 99, 107, 101, 116],
              },
              {
                kind: 'account',
                path: 'auction',
              },
              {
                kind: 'account',
                path: 'buyer',
              },
            ],
          },
        },
        {
          name: 'nft_mint',
        },
        {
          name: 'buyer_nft_ata',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'account',
                path: 'buyer',
              },
              {
                kind: 'account',
                path: 'token_program',
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
            ],
            program: {
              kind: 'const',
              value: [
                140, 151, 37, 143, 78, 36, 137, 241, 187, 61, 16, 41, 20, 142, 13, 131, 11, 90, 19, 153, 218, 255, 16,
                132, 4, 142, 123, 216, 219, 233, 248, 89,
              ],
            },
          },
        },
        {
          name: 'auction',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [97, 117, 99, 116, 105, 111, 110],
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
              {
                kind: 'account',
                path: 'seller',
              },
            ],
          },
        },
        {
          name: 'vault',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'account',
                path: 'auction',
              },
              {
                kind: 'account',
                path: 'token_program',
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
            ],
            program: {
              kind: 'const',
              value: [
                140, 151, 37, 143, 78, 36, 137, 241, 187, 61, 16, 41, 20, 142, 13, 131, 11, 90, 19, 153, 218, 255, 16,
                132, 4, 142, 123, 216, 219, 233, 248, 89,
              ],
            },
          },
        },
        {
          name: 'house',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [104, 111, 117, 115, 101],
              },
              {
                kind: 'account',
                path: 'house.seed',
                account: 'House',
              },
            ],
          },
        },
        {
          name: 'treasury',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [116, 114, 101, 97, 115, 117, 114, 121],
              },
              {
                kind: 'account',
                path: 'house',
              },
            ],
          },
        },
        {
          name: 'associated_token_program',
          address: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
        },
        {
          name: 'token_program',
          address: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        },
        {
          name: 'system_program',
          address: '11111111111111111111111111111111',
        },
      ],
      args: [],
    },
    {
      name: 'withdraw_auction',
      discriminator: [28, 62, 212, 145, 245, 168, 252, 26],
      accounts: [
        {
          name: 'seller',
          writable: true,
          signer: true,
        },
        {
          name: 'nft_mint',
        },
        {
          name: 'seller_nft_ata',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'account',
                path: 'seller',
              },
              {
                kind: 'account',
                path: 'token_program',
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
            ],
            program: {
              kind: 'const',
              value: [
                140, 151, 37, 143, 78, 36, 137, 241, 187, 61, 16, 41, 20, 142, 13, 131, 11, 90, 19, 153, 218, 255, 16,
                132, 4, 142, 123, 216, 219, 233, 248, 89,
              ],
            },
          },
        },
        {
          name: 'auction',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [97, 117, 99, 116, 105, 111, 110],
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
              {
                kind: 'account',
                path: 'seller',
              },
            ],
          },
        },
        {
          name: 'vault',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'account',
                path: 'auction',
              },
              {
                kind: 'account',
                path: 'token_program',
              },
              {
                kind: 'account',
                path: 'nft_mint',
              },
            ],
            program: {
              kind: 'const',
              value: [
                140, 151, 37, 143, 78, 36, 137, 241, 187, 61, 16, 41, 20, 142, 13, 131, 11, 90, 19, 153, 218, 255, 16,
                132, 4, 142, 123, 216, 219, 233, 248, 89,
              ],
            },
          },
        },
        {
          name: 'house',
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [104, 111, 117, 115, 101],
              },
              {
                kind: 'account',
                path: 'house.seed',
                account: 'House',
              },
            ],
          },
        },
        {
          name: 'treasury',
          writable: true,
          pda: {
            seeds: [
              {
                kind: 'const',
                value: [116, 114, 101, 97, 115, 117, 114, 121],
              },
              {
                kind: 'account',
                path: 'house',
              },
            ],
          },
        },
        {
          name: 'associated_token_program',
          address: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
        },
        {
          name: 'token_program',
          address: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        },
        {
          name: 'system_program',
          address: '11111111111111111111111111111111',
        },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: 'Auction',
      discriminator: [218, 94, 247, 242, 126, 233, 131, 81],
    },
    {
      name: 'House',
      discriminator: [21, 145, 94, 109, 254, 199, 210, 151],
    },
    {
      name: 'Ticket',
      discriminator: [41, 228, 24, 165, 78, 90, 235, 200],
    },
  ],
  errors: [
    {
      code: 6000,
      name: 'InvalidHouse',
      msg: 'Invalid house account provided',
    },
    {
      code: 6001,
      name: 'AuctionSoldOut',
      msg: 'Maximum number of auction tickets sold already',
    },
    {
      code: 6002,
      name: 'BidBelowStartingBid',
      msg: "Bid amount is below the auction's starting bid",
    },
    {
      code: 6003,
      name: 'BidIncrementTooSmall',
      msg: 'Bid amount does not meet the minimum tick size increment',
    },
    {
      code: 6004,
      name: 'AuctionEnded',
      msg: 'The auction has already ended',
    },
    {
      code: 6005,
      name: 'AuctionNotEnded',
      msg: 'The auction has not ended',
    },
    {
      code: 6006,
      name: 'NotHighestBidder',
      msg: 'Only the highest bidder can settle this auction',
    },
    {
      code: 6007,
      name: 'AuctionHasBids',
      msg: 'Cannot withdraw an auction that already has active bids',
    },
  ],
  types: [
    {
      name: 'Auction',
      type: {
        kind: 'struct',
        fields: [
          {
            name: 'bump',
            type: 'u8',
          },
          {
            name: 'opening_bid',
            type: 'u64',
          },
          {
            name: 'tickets_sold',
            type: 'u64',
          },
          {
            name: 'tick_size',
            type: 'u64',
          },
          {
            name: 'created_at',
            type: 'i64',
          },
          {
            name: 'mint',
            type: 'pubkey',
          },
          {
            name: 'house',
            type: 'pubkey',
          },
          {
            name: 'seller',
            type: 'pubkey',
          },
          {
            name: 'highest_bid',
            type: {
              option: 'u64',
            },
          },
          {
            name: 'highest_bidder',
            type: {
              option: 'pubkey',
            },
          },
        ],
      },
    },
    {
      name: 'House',
      type: {
        kind: 'struct',
        fields: [
          {
            name: 'bump',
            type: 'u8',
          },
          {
            name: 'treasury_bump',
            type: 'u8',
          },
          {
            name: 'gratuity_pct',
            type: 'u16',
          },
          {
            name: 'auction_duration',
            type: 'i64',
          },
          {
            name: 'ticket_price',
            type: 'u64',
          },
          {
            name: 'seed',
            type: 'u64',
          },
        ],
      },
    },
    {
      name: 'Ticket',
      type: {
        kind: 'struct',
        fields: [
          {
            name: 'bump',
            type: 'u8',
          },
          {
            name: 'house',
            type: 'pubkey',
          },
          {
            name: 'bidder',
            type: 'pubkey',
          },
        ],
      },
    },
  ],
  constants: [
    {
      name: 'HOUSE_SEED',
      type: 'bytes',
      value: '[104, 111, 117, 115, 101]',
    },
  ],
}
