import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Auction } from "../target/types/auction";
import { PublicKey, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";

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
