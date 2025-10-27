'use strict';

const { Contract } = require('fabric-contract-api');

class IdentityRegistry extends Contract {

    // Register a new identity
    async registerIdentity(ctx, did, userAddress, profileHash) {
        const identity = {
            did,
            userAddress,
            profileHash,
            docHashes: []
        };
        await ctx.stub.putState(did, Buffer.from(JSON.stringify(identity)));
        return JSON.stringify(identity);
    }

    // Get identity by DID
    async getIdentity(ctx, did) {
        const identityJSON = await ctx.stub.getState(did);
        if (!identityJSON || identityJSON.length === 0) {
            throw new Error(`The identity ${did} does not exist`);
        }
        return identityJSON.toString();
    }

    // Store a document hash for a DID
    async storeDocumentHash(ctx, did, documentHash) {
        const identityJSON = await ctx.stub.getState(did);
        if (!identityJSON || identityJSON.length === 0) {
            throw new Error(`The identity ${did} does not exist`);
        }
        const identity = JSON.parse(identityJSON.toString());
        identity.docHashes.push(documentHash);
        await ctx.stub.putState(did, Buffer.from(JSON.stringify(identity)));
        return JSON.stringify(identity);
    }

    // Verify a document hash for a DID
    async verifyDocumentHash(ctx, did, documentHash) {
        const identityJSON = await ctx.stub.getState(did);
        if (!identityJSON || identityJSON.length === 0) {
            throw new Error(`The identity ${did} does not exist`);
        }
        const identity = JSON.parse(identityJSON.toString());
        const exists = identity.docHashes.includes(documentHash);
        return { exists };
    }
}

module.exports = IdentityRegistry;