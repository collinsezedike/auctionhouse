import * as anchor from '@coral-xyz/anchor'
import { IDL, AuctionProgram } from '../../types/program'

import { useWallet, useConnection, useAnchorWallet } from '@solana/wallet-adapter-react'
import { Connection, PublicKey } from '@solana/web3.js'

interface UseProgramReturn {
  program: anchor.Program<AuctionProgram>
  userPublicKey: PublicKey | null
  connection: Connection
}

export function useProgram(): UseProgramReturn {
  const { publicKey } = useWallet()
  const { connection } = useConnection()
  const wallet = useAnchorWallet()

  // Program initialization - conditionally create with provider if wallet connected
  let program
  if (wallet) {
    // Create a provider with the wallet for transaction signing
    const provider = new anchor.AnchorProvider(connection, wallet, {
      preflightCommitment: 'confirmed',
    })
    program = new anchor.Program<AuctionProgram>(IDL, provider)
  } else {
    // Create program with just connection for read-only operations
    program = new anchor.Program<AuctionProgram>(IDL, { connection })
  }

  return {
    program,
    userPublicKey: publicKey,
    connection,
  }
}
