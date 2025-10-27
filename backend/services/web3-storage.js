const { Web3Storage } = require('web3.storage');

// Create a new Web3.Storage client
function getClient() {
    const token = process.env.WEB3_STORAGE_TOKEN;
    if (!token) {
        throw new Error('WEB3_STORAGE_TOKEN environment variable is required');
    }
    return new Web3Storage({ token });
}

// Upload a file to Web3.Storage and return the CID
async function uploadFile(file) {
    const client = getClient();
    const cid = await client.put([file]);
    return cid;
}

// Retrieve a file by CID
async function getFile(cid) {
    const client = getClient();
    const res = await client.get(cid);
    if (!res.ok) {
        throw new Error(`Failed to get ${cid}: ${res.status}`);
    }
    const files = await res.files();
    return files;
}

module.exports = {
    uploadFile,
    getFile
};