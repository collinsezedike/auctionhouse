import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Auction } from "../target/types/auction";

import { Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { getAccount, getAssociatedTokenAddress } from "@solana/spl-token";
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

const { expect } = require("chai");

describe("auction", () => {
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

	it("initializes an auction house", async () => {
		await program.methods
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

		const houseAccount = await program.account.house.fetch(house);
		expect(houseAccount.ticketPrice.toNumber()).to.eq(
			ticketPrice.toNumber()
		);
		expect(houseAccount.gratuityPct).to.eq(gratuityPct);
	});

	it("initializes an auction", async () => {
		await program.methods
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

		const auctionAccount = await program.account.auction.fetch(auction);
		expect(auctionAccount.seller.toBase58()).to.eq(
			seller.publicKey.toBase58()
		);
		expect(auctionAccount.openingBid.toNumber()).to.eq(
			openingBid.toNumber()
		);
	});

	it("buys a ticket", async () => {
		const bidderBalanceBefore = await provider.connection.getBalance(
			bidder.publicKey
		);

		await program.methods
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

		const bidderBalanceAfter = await provider.connection.getBalance(
			bidder.publicKey
		);
		expect(bidderBalanceAfter).to.be.lessThan(bidderBalanceBefore);

		const ticketAccount = await program.account.ticket.fetch(ticket);
		expect(ticketAccount.bidder.toBase58()).to.eq(
			bidder.publicKey.toBase58()
		);
	});

	it("bids in auction", async () => {
		const amountToBid = openingBid;

		await program.methods
			.bidInAuction(amountToBid)
			.accountsStrict({
				bidder: bidder.publicKey,
				ticket,
				auction,
				house,
			})
			.signers([bidder])
			.rpc();

		const auctionAccount = await program.account.auction.fetch(auction);
		expect(auctionAccount.highestBid.toNumber()).to.eq(
			amountToBid.toNumber()
		);
		expect(auctionAccount.highestBidder.toBase58()).to.eq(
			ticket.toBase58()
		);
	});

	it("settles an auction", async () => {
		await new Promise((resolve) =>
			setTimeout(resolve, (auctionDuration.toNumber() + 2) * 1000)
		);

		await program.methods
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

		const buyerAtaAccount = await getAccount(
			provider.connection,
			buyerNftAta
		);
		expect(Number(buyerAtaAccount.amount)).to.eq(1); // NFT transferred
	});

	it("withdraws auction after it ends", async () => {
		// Reinitialize a new auction
		nftMint = await createAndMintNFTToUser(provider, seller.publicKey);
		auction = getAuctionPDA(nftMint, seller.publicKey);
		vault = await getAssociatedTokenAddress(nftMint, house, true);
		sellerNftAta = await getAssociatedTokenAddress(
			nftMint,
			seller.publicKey
		);

		await program.methods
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

		// Wait for the auction to end
		await new Promise((resolve) =>
			setTimeout(resolve, (auctionDuration.toNumber() + 2) * 1000)
		);

		// Withdraw the auction
		await program.methods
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

		const auctionInfo = await provider.connection.getAccountInfo(auction);
		expect(auctionInfo).to.be.null; // PDA closed
	});
});
