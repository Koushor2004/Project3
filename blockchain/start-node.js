import { network } from "hardhat";

async function startNode() {
    console.log("Starting Hardhat Network...");

    // This starts the JSON-RPC server
    await network.provider.send("eth_chainId", []);

    console.log("Hardhat Network started successfully!");
    console.log("JSON-RPC server running on http://localhost:8545");

    // Keep the process alive
    await new Promise(() => { });
}

startNode().catch(console.error);