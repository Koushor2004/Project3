// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract IdentityRegistry {
    struct Identity {
        string did;
        address userAddress;
        string profileHash;
        bool isVerified;
        uint256 createdAt;
    }
    
    mapping(string => Identity) public identities;
    mapping(address => string) public addressToDID;
    
    event IdentityRegistered(string did, address userAddress);
    event IdentityVerified(string did);
    
    function registerIdentity(
        string memory did,
        string memory profileHash
    ) external {
        require(bytes(identities[did].did).length == 0, "DID already exists");
        require(bytes(did).length > 0, "DID cannot be empty");
        
        identities[did] = Identity({
            did: did,
            userAddress: msg.sender,
            profileHash: profileHash,
            isVerified: false,
            createdAt: block.timestamp
        });
        
        addressToDID[msg.sender] = did;
        
        emit IdentityRegistered(did, msg.sender);
    }
    
    function getIdentity(string memory did) external view returns (
        address userAddress,
        string memory profileHash,
        bool isVerified,
        uint256 createdAt
    ) {
        Identity memory identity = identities[did];
        return (
            identity.userAddress,
            identity.profileHash,
            identity.isVerified,
            identity.createdAt
        );
    }
    
    function verifyIdentity(string memory did) external {
        identities[did].isVerified = true;
        emit IdentityVerified(did);
    }
}