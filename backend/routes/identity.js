const express = require('express');
const multer = require('multer');
const blockchainService = require('../services/blockchainService');
const ipfsService = require('../services/ipfsService');
const aiService = require('../services/aiService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Register identity
router.post('/register', async (req, res) => {
    try {
        const { did, profileHash, userAddress } = req.body;

        const result = await blockchainService.registerIdentity(did, profileHash, userAddress);

        if (result.success) {
            res.json({
                success: true,
                message: 'Identity registered successfully',
                transactionHash: result.transactionHash
            });
        } else {
            res.status(400).json({
                success: false,
                error: result.error
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Upload document
router.post('/upload-document', upload.single('document'), async (req, res) => {
    try {
        const { did, userAddress } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded'
            });
        }

        // Upload to IPFS
        const ipfsResult = await ipfsService.uploadFile(file.buffer, file.originalname);

        if (!ipfsResult.success) {
            return res.status(500).json({
                success: false,
                error: ipfsResult.error
            });
        }

        // Store hash on blockchain
        const blockchainResult = await blockchainService.addDocumentHash(did, ipfsResult.cid, userAddress);

        if (blockchainResult.success) {
            res.json({
                success: true,
                message: 'Document uploaded successfully',
                cid: ipfsResult.cid,
                transactionHash: blockchainResult.transactionHash
            });
        } else {
            res.status(400).json({
                success: false,
                error: blockchainResult.error
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get identity
router.get('/:did', async (req, res) => {
    try {
        const { did } = req.params;
        const identity = await blockchainService.getIdentity(did);

        if (identity) {
            res.json({ success: true, identity });
        } else {
            res.status(404).json({
                success: false,
                error: 'Identity not found'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get credential suggestions
router.post('/suggest-credentials', async (req, res) => {
    try {
        const { context } = req.body;

        const suggestions = await aiService.getCredentialSuggestions(context);

        res.json({
            success: true,
            suggestions: suggestions.suggestions,
            isFallback: suggestions.isFallback || false
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Verify identity
router.post('/verify/:did', async (req, res) => {
    try {
        const { did } = req.params;

        const result = await blockchainService.verifyIdentity(did);

        if (result.success) {
            res.json({
                success: true,
                message: 'Identity verified successfully',
                transactionHash: result.transactionHash
            });
        } else {
            res.status(400).json({
                success: false,
                error: result.error
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;