import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Auction } from "../target/types/auction";

import { Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { SYSTEM_PROGRAM_ID } from "@coral-xyz/anchor/dist/cjs/native/system";
import { generateAndAirdropSigner, getHousePDA, getTreasury } from "./helpers";

describe("auction", () => {
	// Configure the client to use the local cluster
	const provider = anchor.AnchorProvider.env();
	anchor.setProvider(provider);

	const program = anchor.workspace.auction as Program<Auction>;

	let houseMaster: Keypair;

	let house: PublicKey;
	let treasury: PublicKey;

	const houseSeed = new anchor.BN(Math.floor(Math.random() * 10_000_000_000));
	const ticketPrice = new anchor.BN(0.01 * LAMPORTS_PER_SOL);
	const auctionDuration = new anchor.BN(86_400); // 1 day in seconds
	const gratuityPct = 2000; // 20%

	before(async () => {
		// Generate Signers
		houseMaster = await generateAndAirdropSigner(provider);

		// Derive PDAs
		house = getHousePDA(houseSeed);
		treasury = getTreasury(house);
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
});
