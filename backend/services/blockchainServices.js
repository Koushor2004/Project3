const { ethers } = require('ethers');
const IdentityRegistryABI = require('../artifacts/contracts/IdentityRegistry.sol/IdentityRegistry.json').abi;

class BlockchainService {
    constructor() {
        this.provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545');
        this.contractAddress = process.env.CONTRACT_ADDRESS;
        this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
        this.contract = new ethers.Contract(this.contractAddress, IdentityRegistryABI, this.wallet);
    }

    async registerIdentity(did, profileHash, userAddress) {
        try {
            const tx = await this.contract.registerIdentity(did, profileHash);
            const receipt = await tx.wait();
            return { success: true, transactionHash: receipt.hash };
        } catch (error) {
            console.error('Error registering identity:', error);
            return { success: false, error: error.message };
        }
    }

    async addDocumentHash(did, documentHash, userAddress) {
        try {
            const tx = await this.contract.addDocumentHash(did, documentHash);
            const receipt = await tx.wait();
            return { success: true, transactionHash: receipt.hash };
        } catch (error) {
            console.error('Error adding document hash:', error);
            return { success: false, error: error.message };
        }
    }

    async getIdentity(did) {
        try {
            const identity = await this.contract.getIdentity(did);
            return {
                userAddress: identity[0],
                profileHash: identity[1],
                documentHashes: identity[2],
                isVerified: identity[3],
                createdAt: new Date(Number(identity[4]) * 1000)
            };
        } catch (error) {
            console.error('Error getting identity:', error);
            return null;
        }
    }

    async verifyIdentity(did) {
        try {
            const tx = await this.contract.verifyIdentity(did);
            const receipt = await tx.wait();
            return { success: true, transactionHash: receipt.hash };
        } catch (error) {
            console.error('Error verifying identity:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new BlockchainService();