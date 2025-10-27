const { ethers } = require("hardhat");

async function main() {
    console.log("Deploying IdentityRegistry contract...");

    const IdentityRegistry = await ethers.getContractFactory("IdentityRegistry");
    const identityRegistry = await IdentityRegistry.deploy();

    await identityRegistry.waitForDeployment();
    const address = await identityRegistry.getAddress();

    console.log("IdentityRegistry deployed to:", address);

    // Save the deployment address to a file for the backend to use
    const fs = require('fs');
    const deploymentInfo = {
        address: address,
        network: "localhost",
        deployedAt: new Date().toISOString()
    };

    fs.writeFileSync('./deployment.json', JSON.stringify(deploymentInfo, null, 2));
    console.log("Deployment info saved to deployment.json");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });