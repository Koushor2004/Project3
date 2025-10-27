const { Gateway, Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

// Load the connection profile
const ccpPath = path.resolve(__dirname, '..', 'config', 'connection.json');
const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

// Set up the wallet (identity management)
const walletPath = path.join(process.cwd(), 'wallet');

class FabricClient {
    constructor() {
        this.chaincodeName = 'identity-registry';
        this.channelName = 'mychannel';
    }

    async connect() {
        const gateway = new Gateway();
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        const identity = await wallet.get('appUser');
        if (!identity) {
            throw new Error('Identity not found in wallet');
        }
        await gateway.connect(ccp, {
            wallet,
            identity: 'appUser',
            discovery: { enabled: true, asLocalhost: true }
        });
        const network = await gateway.getNetwork(this.channelName);
        const contract = network.getContract(this.chaincodeName);
        return { gateway, contract };
    }

    async registerIdentity(did, userAddress, profileHash) {
        const { gateway, contract } = await this.connect();
        try {
            await contract.submitTransaction('registerIdentity', did, userAddress, profileHash);
            return await contract.evaluateTransaction('getIdentity', did);
        } finally {
            gateway.disconnect();
        }
    }

    async getIdentity(did) {
        const { gateway, contract } = await this.connect();
        try {
            return await contract.evaluateTransaction('getIdentity', did);
        } finally {
            gateway.disconnect();
        }
    }

    async storeDocumentHash(did, documentHash) {
        const { gateway, contract } = await this.connect();
        try {
            await contract.submitTransaction('storeDocumentHash', did, documentHash);
            return await contract.evaluateTransaction('getIdentity', did);
        } finally {
            gateway.disconnect();
        }
    }

    async verifyDocumentHash(did, documentHash) {
        const { gateway, contract } = await this.connect();
        try {
            const result = await contract.evaluateTransaction('verifyDocumentHash', did, documentHash);
            return JSON.parse(result.toString());
        } finally {
            gateway.disconnect();
        }
    }
}

module.exports = new FabricClient();