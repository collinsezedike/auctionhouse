import { after, before, describe, it } from "node:test";
import { expect } from "chai";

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
	const provider = anchor.AnchorProvider.env();
	anchor.setProvider(provider);
	const program = anchor.workspace.auction as Program<Auction>;

	let alice: Keypair;
	let aliceNFTMint: PublicKey;
	let aliceNFTAta: PublicKey;
	let aliceHouse: PublicKey;
	let aliceHousetreasury: PublicKey;
	let aliceAuction: PublicKey;
	let aliceAuctionVault: PublicKey;
	let aliceTicketForAliceAuction: PublicKey;
	let aliceTicketForBobAuction: PublicKey;

	let bob: Keypair;
	let bobNFTMint: PublicKey;
	let bobNFTAta: PublicKey;
	let bobHouse: PublicKey;
	let bobHousetreasury: PublicKey;
	let bobAuction: PublicKey;
	let bobAuctionVault: PublicKey;
	let bobTicketForBobAuction: PublicKey;
	let bobTicketForAliceAuction: PublicKey;

	let john: Keypair;
	let johnNFTMint: PublicKey;
	let johnNFTAta: PublicKey;
	let johnHouse: PublicKey;
	let johnHousetreasury: PublicKey;
	let johnAuction: PublicKey;
	let johnAuctionVault: PublicKey;
	let johnTicketForBobAuction: PublicKey;

	const aliceHouseSeed = new anchor.BN(
		Math.floor(Math.random() * 10_000_000_000)
	);
	const aliceTicketPrice = new anchor.BN(0.001 * LAMPORTS_PER_SOL);
	const aliceAuctionDuration = new anchor.BN(20); // 20 seconds
	const aliceGratuityPct = 2000; // 20%
	const aliceOpeningBid = new anchor.BN(1 * LAMPORTS_PER_SOL);
	const aliceTickSize = new anchor.BN(0.5 * LAMPORTS_PER_SOL);

	const bobHouseSeed = new anchor.BN(
		Math.floor(Math.random() * 10_000_000_000)
	);
	const bobTicketPrice = new anchor.BN(0.001 * LAMPORTS_PER_SOL);
	const bobAuctionDuration = new anchor.BN(30); // 30 seconds
	const bobGratuityPct = 2000; // 20%
	const bobOpeningBid = new anchor.BN(1 * LAMPORTS_PER_SOL);
	const bobTickSize = new anchor.BN(0.5 * LAMPORTS_PER_SOL);

	const johnHouseSeed = new anchor.BN(
		Math.floor(Math.random() * 10_000_000_000)
	);
	const johnTicketPrice = new anchor.BN(0.001 * LAMPORTS_PER_SOL);
	const johnAuctionDuration = new anchor.BN(2); // 2 seconds
	const johnGratuityPct = 2000; // 20%
	const johnOpeningBid = new anchor.BN(1 * LAMPORTS_PER_SOL);
	const johnTickSize = new anchor.BN(0.5 * LAMPORTS_PER_SOL);

	before(async () => {
		alice = await generateAndAirdropSigner(provider);
		aliceNFTMint = await createAndMintNFTToUser(provider, alice.publicKey);
		aliceNFTAta = await getAssociatedTokenAddress(
			aliceNFTMint,
			alice.publicKey
		);
		aliceHouse = getHousePDA(aliceHouseSeed);
		aliceHousetreasury = getTreasury(aliceHouse);
		aliceAuction = getAuctionPDA(aliceNFTMint, alice.publicKey);
		aliceAuctionVault = await getAssociatedTokenAddress(
			aliceNFTMint,
			aliceAuction,
			true
		);

		bob = await generateAndAirdropSigner(provider);
		bobNFTMint = await createAndMintNFTToUser(provider, bob.publicKey);
		bobNFTAta = await getAssociatedTokenAddress(bobNFTMint, bob.publicKey);
		bobHouse = getHousePDA(bobHouseSeed);
		bobHousetreasury = getTreasury(bobHouse);
		bobAuction = getAuctionPDA(bobNFTMint, bob.publicKey);
		bobAuctionVault = await getAssociatedTokenAddress(
			bobNFTMint,
			bobAuction,
			true
		);

		john = await generateAndAirdropSigner(provider);
		johnNFTMint = await createAndMintNFTToUser(provider, john.publicKey);
		johnNFTAta = await getAssociatedTokenAddress(
			johnNFTMint,
			john.publicKey
		);
		johnHouse = getHousePDA(johnHouseSeed);
		johnHousetreasury = getTreasury(johnHouse);
		johnAuction = getAuctionPDA(johnNFTMint, john.publicKey);
		johnAuctionVault = await getAssociatedTokenAddress(
			johnNFTMint,
			johnAuction,
			true
		);

		aliceTicketForAliceAuction = getTicketPDA(
			aliceAuction,
			alice.publicKey
		);
		aliceTicketForBobAuction = getTicketPDA(bobAuction, alice.publicKey);

		bobTicketForAliceAuction = getTicketPDA(aliceAuction, bob.publicKey);
		bobTicketForBobAuction = getTicketPDA(bobAuction, bob.publicKey);

		johnTicketForBobAuction = getTicketPDA(bobAuction, john.publicKey);
	});

	describe("Initialize House", async () => {
		it("initializes alice's auction house", async () => {
			await program.methods
				.initializeHouse(
					aliceHouseSeed,
					aliceTicketPrice,
					aliceGratuityPct,
					aliceAuctionDuration
				)
				.accountsStrict({
					houseMaster: alice.publicKey,
					house: aliceHouse,
					treasury: aliceHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([alice])
				.rpc();

			const houseAccount = await program.account.house.fetch(aliceHouse);
			expect(houseAccount.ticketPrice.toNumber()).to.eq(
				aliceTicketPrice.toNumber()
			);
			expect(houseAccount.gratuityPct).to.eq(aliceGratuityPct);
		});

		it("initializes bob's auction house", async () => {
			await program.methods
				.initializeHouse(
					bobHouseSeed,
					bobTicketPrice,
					bobGratuityPct,
					bobAuctionDuration
				)
				.accountsStrict({
					houseMaster: bob.publicKey,
					house: bobHouse,
					treasury: bobHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([bob])
				.rpc();

			const houseAccount = await program.account.house.fetch(bobHouse);
			expect(houseAccount.ticketPrice.toNumber()).to.eq(
				bobTicketPrice.toNumber()
			);
			expect(houseAccount.gratuityPct).to.eq(bobGratuityPct);
		});
	});

	describe("Initialize Auction", async () => {
		it("initializes alice's auction in alice's house", async () => {
			await program.methods
				.initializeAuction(aliceOpeningBid, aliceTickSize)
				.accountsStrict({
					seller: alice.publicKey,
					sellerNftAta: aliceNFTAta,
					nftMint: aliceNFTMint,
					auction: aliceAuction,
					house: aliceHouse,
					vault: aliceAuctionVault,
					associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
					tokenProgram: TOKEN_PROGRAM_ID,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([alice])
				.rpc();

			const auctionAccount = await program.account.auction.fetch(
				aliceAuction
			);
			expect(auctionAccount.seller.toBase58()).to.eq(
				alice.publicKey.toBase58()
			);
			expect(auctionAccount.house.toBase58()).to.eq(
				aliceHouse.toBase58()
			);
			expect(auctionAccount.mint.toBase58()).to.eq(
				aliceNFTMint.toBase58()
			);
			expect(auctionAccount.openingBid.toNumber()).to.eq(
				aliceOpeningBid.toNumber()
			);
			expect(auctionAccount.tickSize.toNumber()).to.eq(
				aliceTickSize.toNumber()
			);
			expect(auctionAccount.highestBid).to.be.null;
			expect(auctionAccount.highestBidder).to.be.null;
		});

		it("initializes bob's auction in bob's house", async () => {
			await program.methods
				.initializeAuction(bobOpeningBid, bobTickSize)
				.accountsStrict({
					seller: bob.publicKey,
					sellerNftAta: bobNFTAta,
					nftMint: bobNFTMint,
					auction: bobAuction,
					house: bobHouse,
					vault: bobAuctionVault,
					associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
					tokenProgram: TOKEN_PROGRAM_ID,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([bob])
				.rpc();

			const auctionAccount = await program.account.auction.fetch(
				bobAuction
			);
			expect(auctionAccount.seller.toBase58()).to.eq(
				bob.publicKey.toBase58()
			);
			expect(auctionAccount.house.toBase58()).to.eq(bobHouse.toBase58());
		});

		it("fails if john tries to initialize an auction in an uninitialized house", async () => {
			let transactionFailed = false;
			try {
				await program.methods
					.initializeAuction(johnOpeningBid, johnTickSize)
					.accountsStrict({
						seller: john.publicKey,
						sellerNftAta: johnNFTAta,
						nftMint: johnNFTMint,
						auction: johnAuction,
						house: johnHouse,
						vault: johnAuctionVault,
						associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
						tokenProgram: TOKEN_PROGRAM_ID,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([john])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: AccountNotInitialized."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("fails if bob tries to initialize a new auction with an already auctioned NFT", async () => {
			let transactionFailed = false;
			try {
				await program.methods
					.initializeAuction(bobOpeningBid, bobTickSize)
					.accountsStrict({
						seller: bob.publicKey,
						sellerNftAta: bobNFTAta,
						nftMint: bobNFTMint,
						auction: bobAuction,
						house: bobHouse,
						vault: bobAuctionVault,
						associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
						tokenProgram: TOKEN_PROGRAM_ID,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([bob])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains("already in use");
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		// Initialize John's house when this round of tests has finished
		after(async () => {
			await program.methods
				.initializeHouse(
					johnHouseSeed,
					johnTicketPrice,
					johnGratuityPct,
					johnAuctionDuration
				)
				.accountsStrict({
					houseMaster: john.publicKey,
					house: johnHouse,
					treasury: johnHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([john])
				.rpc();
		});
	});

	describe("Buy Ticket", async () => {
		it("buys alice a ticket for alice's auction", async () => {
			const aliceBalanceBefore = await provider.connection.getBalance(
				alice.publicKey
			);

			await program.methods
				.buyTicket()
				.accountsStrict({
					bidder: alice.publicKey,
					ticket: aliceTicketForAliceAuction,
					auction: aliceAuction,
					house: aliceHouse,
					treasury: aliceHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([alice])
				.rpc();

			const aliceBalanceAfter = await provider.connection.getBalance(
				alice.publicKey
			);
			expect(aliceBalanceAfter).to.be.lessThanOrEqual(
				aliceBalanceBefore - aliceTicketPrice.toNumber()
			);

			const ticketAccount = await program.account.ticket.fetch(
				aliceTicketForAliceAuction
			);
			expect(ticketAccount.bidder.toBase58()).to.eq(
				alice.publicKey.toBase58()
			);
		});

		it("buys alice a ticket for bob's auction", async () => {
			const aliceBalanceBefore = await provider.connection.getBalance(
				alice.publicKey
			);

			await program.methods
				.buyTicket()
				.accountsStrict({
					bidder: alice.publicKey,
					ticket: aliceTicketForBobAuction,
					auction: bobAuction,
					house: bobHouse,
					treasury: bobHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([alice])
				.rpc();

			const aliceBalanceAfter = await provider.connection.getBalance(
				alice.publicKey
			);
			expect(aliceBalanceAfter).to.be.lessThanOrEqual(
				aliceBalanceBefore - bobTicketPrice.toNumber()
			);

			const ticketAccount = await program.account.ticket.fetch(
				aliceTicketForAliceAuction
			);
			expect(ticketAccount.bidder.toBase58()).to.eq(
				alice.publicKey.toBase58()
			);
		});

		it("buys bob a ticket for alice's auction", async () => {
			const bobBalanceBefore = await provider.connection.getBalance(
				bob.publicKey
			);

			await program.methods
				.buyTicket()
				.accountsStrict({
					bidder: bob.publicKey,
					ticket: bobTicketForAliceAuction,
					auction: aliceAuction,
					house: aliceHouse,
					treasury: aliceHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([bob])
				.rpc();

			const bobBalanceAfter = await provider.connection.getBalance(
				bob.publicKey
			);
			expect(bobBalanceAfter).to.be.lessThanOrEqual(
				bobBalanceBefore - aliceTicketPrice.toNumber()
			);

			const ticketAccount = await program.account.ticket.fetch(
				bobTicketForAliceAuction
			);
			expect(ticketAccount.bidder.toBase58()).to.eq(
				bob.publicKey.toBase58()
			);
		});

		it("buys bob a ticket for bob's auction", async () => {
			const bobBalanceBefore = await provider.connection.getBalance(
				bob.publicKey
			);

			await program.methods
				.buyTicket()
				.accountsStrict({
					bidder: bob.publicKey,
					ticket: bobTicketForBobAuction,
					auction: bobAuction,
					house: bobHouse,
					treasury: bobHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([bob])
				.rpc();

			const bobBalanceAfter = await provider.connection.getBalance(
				bob.publicKey
			);
			expect(bobBalanceAfter).to.be.lessThanOrEqual(
				bobBalanceBefore - bobTicketPrice.toNumber()
			);

			const ticketAccount = await program.account.ticket.fetch(
				bobTicketForBobAuction
			);
			expect(ticketAccount.bidder.toBase58()).to.eq(
				bob.publicKey.toBase58()
			);
		});

		it("fails if john tries to buy a ticket for an auction that has ended", async () => {
			let transactionFailed = false;

			const newNFTMint = await createAndMintNFTToUser(
				provider,
				john.publicKey
			);
			const newNFTAta = await getAssociatedTokenAddress(
				newNFTMint,
				john.publicKey
			);
			const newAuction = getAuctionPDA(newNFTMint, john.publicKey);
			const newAuctionOpeningBid = new anchor.BN(1 * LAMPORTS_PER_SOL);
			const newAuctionTickSize = new anchor.BN(0.5 * LAMPORTS_PER_SOL);
			const newAuctionVault = await getAssociatedTokenAddress(
				newNFTMint,
				newAuction,
				true
			);

			const johnTicketForNewAuction = getTicketPDA(
				newAuction,
				john.publicKey
			);

			// 1. Initialize a new auction
			await program.methods
				.initializeAuction(newAuctionOpeningBid, newAuctionTickSize)
				.accountsStrict({
					seller: john.publicKey,
					sellerNftAta: newNFTAta,
					nftMint: newNFTMint,
					auction: newAuction,
					house: johnHouse,
					vault: newAuctionVault,
					associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
					tokenProgram: TOKEN_PROGRAM_ID,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([john])
				.rpc();

			// 2. Wait for the auction to end
			await new Promise((resolve) =>
				setTimeout(resolve, (johnAuctionDuration.toNumber() + 2) * 1000)
			);

			// 3. Try to buy a ticket
			try {
				await program.methods
					.buyTicket()
					.accountsStrict({
						bidder: john.publicKey,
						ticket: johnTicketForNewAuction,
						auction: newAuction,
						house: johnHouse,
						treasury: johnHousetreasury,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([john])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains("Error Code: AuctionEnded.");
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});
	});

	describe("Bid In Auction", async () => {
		it("allows alice to bid in alice's auction", async () => {
			await program.methods
				.bidInAuction(aliceOpeningBid)
				.accountsStrict({
					bidder: alice.publicKey,
					ticket: aliceTicketForAliceAuction,
					auction: aliceAuction,
					house: aliceHouse,
				})
				.signers([alice])
				.rpc();
			const auctionAccount = await program.account.auction.fetch(
				aliceAuction
			);
			expect(auctionAccount.highestBid.toNumber()).to.eq(
				aliceOpeningBid.toNumber()
			);
			expect(auctionAccount.highestBidder.toBase58()).to.eq(
				aliceTicketForAliceAuction.toBase58()
			);
		});

		it("allows bob to top bid in alice's auction", async () => {
			const bobBid = aliceOpeningBid.add(aliceTickSize);
			await program.methods
				.bidInAuction(bobBid)
				.accountsStrict({
					bidder: bob.publicKey,
					ticket: bobTicketForAliceAuction,
					auction: aliceAuction,
					house: aliceHouse,
				})
				.signers([bob])
				.rpc();
			const auctionAccount = await program.account.auction.fetch(
				aliceAuction
			);
			expect(auctionAccount.highestBid.toNumber()).to.eq(
				bobBid.toNumber()
			);
			expect(auctionAccount.highestBidder.toBase58()).to.eq(
				bobTicketForAliceAuction.toBase58()
			);
		});

		it("fails if bob tries to top bid by less than the tick size in alice's auction", async () => {
			const auction = await program.account.auction.fetch(aliceAuction);
			const bobBid = auction.highestBid
				.add(aliceTickSize)
				.sub(new anchor.BN(1));

			let transactionFailed = false;
			try {
				await program.methods
					.bidInAuction(bobBid)
					.accountsStrict({
						bidder: bob.publicKey,
						ticket: bobTicketForAliceAuction,
						auction: aliceAuction,
						house: aliceHouse,
					})
					.signers([bob])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: BidIncrementTooSmall."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("fails if bob tries to bid less than the opening bid in bob's auction", async () => {
			const bobBid = new anchor.BN(bobOpeningBid.toNumber() - 1);

			let transactionFailed = false;
			try {
				await program.methods
					.bidInAuction(bobBid)
					.accountsStrict({
						bidder: bob.publicKey,
						ticket: bobTicketForBobAuction,
						auction: bobAuction,
						house: bobHouse,
					})
					.signers([bob])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: BidBelowStartingBid."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("fails if john tries to bid in alice's auction without a ticket", async () => {
			const auction = await program.account.auction.fetch(aliceAuction);
			const johnBid = auction.highestBid.add(aliceTickSize);

			let transactionFailed = false;
			try {
				await program.methods
					.bidInAuction(johnBid)
					.accountsStrict({
						bidder: john.publicKey,
						ticket: johnTicketForBobAuction,
						auction: aliceAuction,
						house: aliceHouse,
					})
					.signers([john])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: AccountNotInitialized."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("fails if john tries to bid in an auction that has ended", async () => {
			let transactionFailed = false;

			const newNFTMint = await createAndMintNFTToUser(
				provider,
				john.publicKey
			);
			const newNFTAta = await getAssociatedTokenAddress(
				newNFTMint,
				john.publicKey
			);
			const newAuction = getAuctionPDA(newNFTMint, john.publicKey);
			const newAuctionOpeningBid = new anchor.BN(1 * LAMPORTS_PER_SOL);
			const newAuctionTickSize = new anchor.BN(0.5 * LAMPORTS_PER_SOL);
			const newAuctionVault = await getAssociatedTokenAddress(
				newNFTMint,
				newAuction,
				true
			);

			const johnTicketForNewAuction = getTicketPDA(
				newAuction,
				john.publicKey
			);

			// 1. Initialize a new auction
			await program.methods
				.initializeAuction(newAuctionOpeningBid, newAuctionTickSize)
				.accountsStrict({
					seller: john.publicKey,
					sellerNftAta: newNFTAta,
					nftMint: newNFTMint,
					auction: newAuction,
					house: johnHouse,
					vault: newAuctionVault,
					associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
					tokenProgram: TOKEN_PROGRAM_ID,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([john])
				.rpc();

			// 2. Buy a ticket
			await program.methods
				.buyTicket()
				.accountsStrict({
					bidder: john.publicKey,
					ticket: johnTicketForNewAuction,
					auction: newAuction,
					house: johnHouse,
					treasury: johnHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([john])
				.rpc();

			// 3. Wait for the auction to end
			await new Promise((resolve) =>
				setTimeout(resolve, (johnAuctionDuration.toNumber() + 2) * 1000)
			);

			// 4. Try to bid
			try {
				await program.methods
					.bidInAuction(newAuctionOpeningBid)
					.accountsStrict({
						bidder: john.publicKey,
						ticket: johnTicketForNewAuction,
						auction: newAuction,
						house: johnHouse,
					})
					.signers([john])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains("Error Code: AuctionEnded.");
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});
	});

	describe("Settle Auction", async () => {
		it("fails if bob tries to settle alice's auction before it ends", async () => {
			let transactionFailed = false;
			const bobATAForAliceNFT = await getAssociatedTokenAddress(
				aliceNFTMint,
				bob.publicKey
			);
			try {
				await program.methods
					.settleAuction()
					.accountsStrict({
						buyer: bob.publicKey,
						buyerNftAta: bobATAForAliceNFT,
						ticket: bobTicketForAliceAuction,
						auction: aliceAuction,
						vault: aliceAuctionVault,
						nftMint: aliceNFTMint,
						seller: alice.publicKey,
						house: aliceHouse,
						treasury: aliceHousetreasury,
						associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
						tokenProgram: TOKEN_PROGRAM_ID,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([bob])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: AuctionNotEnded."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("fails if alice tries to settle alice's auction while not being the top bidder", async () => {
			let transactionFailed = false;

			// Wait 5 seconds for the auction to end
			await new Promise((resolve) => setTimeout(resolve, 5 * 1000));

			try {
				await program.methods
					.settleAuction()
					.accountsStrict({
						buyer: alice.publicKey,
						buyerNftAta: aliceNFTAta,
						ticket: aliceTicketForAliceAuction,
						auction: aliceAuction,
						vault: aliceAuctionVault,
						nftMint: aliceNFTMint,
						seller: alice.publicKey,
						house: aliceHouse,
						treasury: aliceHousetreasury,
						associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
						tokenProgram: TOKEN_PROGRAM_ID,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([alice])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: NotHighestBidder."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("settles alice's auction", async () => {
			const bobATAForAliceNFT = await getAssociatedTokenAddress(
				aliceNFTMint,
				bob.publicKey
			);

			await program.methods
				.settleAuction()
				.accountsStrict({
					buyer: bob.publicKey,
					buyerNftAta: bobATAForAliceNFT,
					ticket: bobTicketForAliceAuction,
					auction: aliceAuction,
					vault: aliceAuctionVault,
					nftMint: aliceNFTMint,
					seller: alice.publicKey,
					house: aliceHouse,
					treasury: aliceHousetreasury,
					associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
					tokenProgram: TOKEN_PROGRAM_ID,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([bob])
				.rpc();

			// 		const buyerAtaAccount = await getAccount(
			// 			provider.connection,
			// 			buyerNftAta
			// 		);
			// 		expect(Number(buyerAtaAccount.amount)).to.eq(1); // NFT transferred
		});
	});

	describe("Withdraw Auction", async () => {
		it("fails if bob tries to withdraw bob's auction before it ends", async () => {
			let transactionFailed = false;
			try {
				await program.methods
					.withdrawAuction()
					.accountsStrict({
						seller: bob.publicKey,
						sellerNftAta: bobNFTAta,
						auction: bobAuction,
						vault: bobAuctionVault,
						nftMint: bobNFTMint,
						house: bobHouse,
						treasury: bobHousetreasury,
						associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
						tokenProgram: TOKEN_PROGRAM_ID,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([bob])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: AuctionNotEnded."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("fails if john tries to withdraw bob's auction", async () => {
			let transactionFailed = false;

			// Wait 5 seconds for the auction to end
			await new Promise((resolve) => setTimeout(resolve, 5 * 1000));

			try {
				await program.methods
					.withdrawAuction()
					.accountsStrict({
						seller: john.publicKey,
						sellerNftAta: bobNFTAta,
						auction: bobAuction,
						vault: bobAuctionVault,
						nftMint: bobNFTMint,
						house: bobHouse,
						treasury: bobHousetreasury,
						associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
						tokenProgram: TOKEN_PROGRAM_ID,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([john])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains("constraint was violated.");
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("fails if john tries to withdraw an auction with bids", async () => {
			let transactionFailed = false;

			const newNFTMint = await createAndMintNFTToUser(
				provider,
				john.publicKey
			);
			const newNFTAta = await getAssociatedTokenAddress(
				newNFTMint,
				john.publicKey
			);
			const newAuction = getAuctionPDA(newNFTMint, john.publicKey);
			const newAuctionOpeningBid = new anchor.BN(1 * LAMPORTS_PER_SOL);
			const newAuctionTickSize = new anchor.BN(0.5 * LAMPORTS_PER_SOL);
			const newAuctionVault = await getAssociatedTokenAddress(
				newNFTMint,
				newAuction,
				true
			);

			const johnTicketForNewAuction = getTicketPDA(
				newAuction,
				john.publicKey
			);

			// 1. Initialize a new auction
			await program.methods
				.initializeAuction(newAuctionOpeningBid, newAuctionTickSize)
				.accountsStrict({
					seller: john.publicKey,
					sellerNftAta: newNFTAta,
					nftMint: newNFTMint,
					auction: newAuction,
					house: johnHouse,
					vault: newAuctionVault,
					associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
					tokenProgram: TOKEN_PROGRAM_ID,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([john])
				.rpc();

			// 2. Buy a ticket
			await program.methods
				.buyTicket()
				.accountsStrict({
					bidder: john.publicKey,
					ticket: johnTicketForNewAuction,
					auction: newAuction,
					house: johnHouse,
					treasury: johnHousetreasury,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([john])
				.rpc();

			// 3. Bid in auction
			await program.methods
				.bidInAuction(newAuctionOpeningBid)
				.accountsStrict({
					bidder: john.publicKey,
					ticket: johnTicketForNewAuction,
					auction: newAuction,
					house: johnHouse,
				})
				.signers([john])
				.rpc();

			// 4. Wait for the auction to end
			await new Promise((resolve) =>
				setTimeout(resolve, (johnAuctionDuration.toNumber() + 2) * 1000)
			);

			try {
				await program.methods
					.withdrawAuction()
					.accountsStrict({
						seller: john.publicKey,
						sellerNftAta: newNFTAta,
						auction: newAuction,
						vault: newAuctionVault,
						nftMint: newNFTMint,
						house: johnHouse,
						treasury: johnHousetreasury,
						associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
						tokenProgram: TOKEN_PROGRAM_ID,
						systemProgram: SYSTEM_PROGRAM_ID,
					})
					.signers([john])
					.rpc();
			} catch (error) {
				transactionFailed = true;
				expect(error.message).to.contains(
					"Error Code: AuctionHasBids."
				);
			} finally {
				expect(transactionFailed).to.be.true;
			}
		});

		it("withdraws bob's auction", async () => {
			await program.methods
				.withdrawAuction()
				.accountsStrict({
					seller: bob.publicKey,
					sellerNftAta: bobNFTAta,
					auction: bobAuction,
					vault: bobAuctionVault,
					nftMint: bobNFTMint,
					house: bobHouse,
					treasury: bobHousetreasury,
					associatedTokenProgram: ASSOCIATED_PROGRAM_ID,
					tokenProgram: TOKEN_PROGRAM_ID,
					systemProgram: SYSTEM_PROGRAM_ID,
				})
				.signers([bob])
				.rpc();

			// 		const auctionInfo = await provider.connection.getAccountInfo(auction);
			// 		expect(auctionInfo).to.be.null; // PDA closed
		});
	});
});
