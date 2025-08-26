import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Auction } from "../target/types/auction";

import { Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddress } from "@solana/spl-token";
import { SYSTEM_PROGRAM_ID } from "@coral-xyz/anchor/dist/cjs/native/system";
import {
	ASSOCIATED_PROGRAM_ID,
	TOKEN_PROGRAM_ID,
} from "@coral-xyz/anchor/dist/cjs/utils/token";

import {
	createAndMintNFTToUser,
	generateAndAirdropSigner,
	getAuctionPDA,
	getHousePDA,
	getTicketPDA,
	getTreasury,
} from "./helpers";

describe("auction", () => {
	// Configure the client to use the local cluster
	const provider = anchor.AnchorProvider.env();
	anchor.setProvider(provider);

	const program = anchor.workspace.auction as Program<Auction>;

	let houseMaster: Keypair;
	let seller: Keypair;
	let bidder: Keypair;

	let house: PublicKey;
	let treasury: PublicKey;

	let nftMint: PublicKey;
	let auction: PublicKey;
	let ticket: PublicKey;
	let vault: PublicKey;
	let sellerNftAta: PublicKey;
	let buyerNftAta: PublicKey;

	const houseSeed = new anchor.BN(Math.floor(Math.random() * 10_000_000_000));
	const ticketPrice = new anchor.BN(0.001 * LAMPORTS_PER_SOL);
	const auctionDuration = new anchor.BN(5); // 5 seconds
	const gratuityPct = 2000; // 20%
	const openingBid = new anchor.BN(1 * LAMPORTS_PER_SOL);
	const tickSize = new anchor.BN(0.5 * LAMPORTS_PER_SOL);

	before(async () => {
		// Generate Signers
		houseMaster = await generateAndAirdropSigner(provider);
		seller = await generateAndAirdropSigner(provider);
		bidder = await generateAndAirdropSigner(provider);

		nftMint = await createAndMintNFTToUser(provider, seller.publicKey);

		// Derive PDAs
		house = getHousePDA(houseSeed);
		treasury = getTreasury(house);
		auction = getAuctionPDA(nftMint, seller.publicKey);
		ticket = getTicketPDA(auction, bidder.publicKey);

		vault = await getAssociatedTokenAddress(nftMint, house, true);
		sellerNftAta = await getAssociatedTokenAddress(
			nftMint,
			seller.publicKey
		);
		buyerNftAta = await getAssociatedTokenAddress(
			nftMint,
			bidder.publicKey
		);
	});

	it("Should initialize an auction house", async () => {
		const tx = await program.methods
			.initializeHouse(
				houseSeed,
				ticketPrice,
				gratuityPct,
				auctionDuration
			)
			.accountsStrict({
				houseMaster: houseMaster.publicKey,
				house,
				treasury,
				systemProgram: SYSTEM_PROGRAM_ID,
			})
			.signers([houseMaster])
			.rpc();
		console.log(`https://solscan.io/tx/${tx}?cluster=devnet`);
	});

	it("Should initialize an auction", async () => {
		const tx = await program.methods
			.initializeAuction(openingBid, tickSize)
			.accountsStrict({
				seller: seller.publicKey,
				sellerNftAta,
				nftMint,
				auction,
				house,
				vault,
				associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
				tokenProgram: TOKEN_PROGRAM_ID,
				systemProgram: SYSTEM_PROGRAM_ID,
			})
			.signers([seller])
			.rpc();
		console.log(`https://solscan.io/tx/${tx}?cluster=devnet`);
	});

	it("Should buy a ticket", async () => {
		const tx = await program.methods
			.buyTicket()
			.accountsStrict({
				bidder: bidder.publicKey,
				ticket,
				auction,
				house,
				treasury,
				systemProgram: SYSTEM_PROGRAM_ID,
			})
			.signers([bidder])
			.rpc();
		console.log(`https://solscan.io/tx/${tx}?cluster=devnet`);
	});

	it("Should bid in an auction", async () => {
		const amountToBid = openingBid;
		const tx = await program.methods
			.bidInAuction(amountToBid)
			.accountsStrict({
				bidder: bidder.publicKey,
				ticket,
				auction,
				house,
			})
			.signers([bidder])
			.rpc();
		console.log(`https://solscan.io/tx/${tx}?cluster=devnet`);
	});

	it("Should settle an auction", async () => {
		await new Promise((resolve) =>
			setTimeout(resolve, (auctionDuration.toNumber() + 2) * 1000)
		); // Wait for extra 2 seconds (in milliseconds)

		const tx = await program.methods
			.settleAuction()
			.accountsStrict({
				buyer: bidder.publicKey,
				seller: seller.publicKey,
				ticket,
				auction,
				house,
				vault,
				treasury,
				buyerNftAta,
				nftMint,
				associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
				tokenProgram: TOKEN_PROGRAM_ID,
				systemProgram: SYSTEM_PROGRAM_ID,
			})
			.signers([bidder])
			.rpc();
		console.log(`https://solscan.io/tx/${tx}?cluster=devnet`);
	});

	it("Should initialize a new auction", async () => {
		nftMint = await createAndMintNFTToUser(provider, seller.publicKey);
		auction = getAuctionPDA(nftMint, seller.publicKey);
		vault = await getAssociatedTokenAddress(nftMint, house, true);
		sellerNftAta = await getAssociatedTokenAddress(
			nftMint,
			seller.publicKey
		);

		const tx = await program.methods
			.initializeAuction(openingBid, tickSize)
			.accountsStrict({
				seller: seller.publicKey,
				sellerNftAta,
				nftMint,
				auction,
				house,
				vault,
				associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
				tokenProgram: TOKEN_PROGRAM_ID,
				systemProgram: SYSTEM_PROGRAM_ID,
			})
			.signers([seller])
			.rpc();
		console.log(`https://solscan.io/tx/${tx}?cluster=devnet`);
	});

	it("Should withdraw an auction after it has ended", async () => {
		await new Promise((resolve) =>
			setTimeout(resolve, (auctionDuration.toNumber() + 2) * 1000)
		); // Wait for extra 2 seconds (in milliseconds)

		const tx = await program.methods
			.withdrawAuction()
			.accountsStrict({
				seller: seller.publicKey,
				sellerNftAta,
				house,
				auction,
				nftMint,
				treasury,
				vault,
				associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
				tokenProgram: TOKEN_PROGRAM_ID,
				systemProgram: SYSTEM_PROGRAM_ID,
			})
			.signers([seller])
			.rpc();
		console.log(`https://solscan.io/tx/${tx}?cluster=devnet`);
	});
});
