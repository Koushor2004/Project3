const { Web3Storage, File } = require('web3.storage');

class IPFSService {
    constructor() {
        this.client = new Web3Storage({ token: process.env.WEB3_STORAGE_TOKEN });
    }

    async uploadFile(fileBuffer, fileName) {
        try {
            const file = new File([fileBuffer], fileName, { type: 'application/octet-stream' });
            const cid = await this.client.put([file], {
                name: fileName,
                maxRetries: 3
            });

            return { success: true, cid: cid };
        } catch (error) {
            console.error('Error uploading to IPFS:', error);
            return { success: false, error: error.message };
        }
    }

    async getFile(cid) {
        try {
            const res = await this.client.get(cid);
            if (!res.ok) {
                throw new Error(`Failed to get ${cid}: ${res.status}`);
            }

            const files = await res.files();
            return { success: true, files: files };
        } catch (error) {
            console.error('Error retrieving from IPFS:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new IPFSService();