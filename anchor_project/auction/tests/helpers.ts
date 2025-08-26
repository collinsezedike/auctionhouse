import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Auction } from "../target/types/auction";
import { PublicKey, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import {
	createMint,
	getOrCreateAssociatedTokenAccount,
	mintTo,
} from "@solana/spl-token";

const { programId } = anchor.workspace.auction as Program<Auction>;

export async function generateAndAirdropSigner(
	provider: anchor.AnchorProvider
): Promise<Keypair> {
	const keypair = Keypair.generate();
	const signature = await provider.connection.requestAirdrop(
		keypair.publicKey,
		5 * LAMPORTS_PER_SOL
	);
	const { blockhash, lastValidBlockHeight } =
		await provider.connection.getLatestBlockhash();
	await provider.connection.confirmTransaction({
		blockhash,
		lastValidBlockHeight,
		signature,
	});
	return keypair;
}

export async function createAndMintNFTToUser(
	provider: anchor.AnchorProvider,
	user: PublicKey
): Promise<PublicKey> {
	const feePayer = await generateAndAirdropSigner(provider);

	const mint = await createMint(
		provider.connection,
		feePayer,
		feePayer.publicKey,
		null,
		0
	);

	const toTokenAccount = await getOrCreateAssociatedTokenAccount(
		provider.connection,
		feePayer,
		mint,
		user
	);

	await mintTo(
		provider.connection,
		feePayer,
		mint,
		toTokenAccount.address,
		feePayer.publicKey,
		1
	);

	return mint;
}

export function getHousePDA(houseSeed: anchor.BN): PublicKey {
	const [housePDA] = PublicKey.findProgramAddressSync(
		[Buffer.from("house"), houseSeed.toBuffer("le", 8)],
		programId
	);
	return housePDA;
}

export function getTreasury(housePDA: PublicKey): PublicKey {
	const [treasury] = PublicKey.findProgramAddressSync(
		[Buffer.from("treasury"), housePDA.toBuffer()],
		programId
	);
	return treasury;
}

export function getAuctionPDA(
	nftMint: PublicKey,
	seller: PublicKey
): PublicKey {
	const [auctionPDA] = PublicKey.findProgramAddressSync(
		[Buffer.from("auction"), nftMint.toBuffer(), seller.toBuffer()],
		programId
	);
	return auctionPDA;
}

export function getTicketPDA(auction: PublicKey, bidder: PublicKey): PublicKey {
	const [ticketPDA] = PublicKey.findProgramAddressSync(
		[Buffer.from("ticket"), auction.toBuffer(), bidder.toBuffer()],
		programId
	);
	return ticketPDA;
}
