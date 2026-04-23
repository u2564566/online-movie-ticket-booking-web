const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying with:', deployer.address);

  // Deploy CIT token
  const CITFactory = await hre.ethers.getContractFactory('CIT');
  const cit = await CITFactory.deploy(deployer.address);
  await cit.waitForDeployment();
  const citAddress = await cit.getAddress();
  console.log('CIT deployed at:', citAddress);

  // Deploy MovieTicket with CIT as payment token
  const Factory = await hre.ethers.getContractFactory('MovieTicket');
  const contract = await Factory.deploy(deployer.address, citAddress);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log('MovieTicket deployed at:', address);

  const artifact = await hre.artifacts.readArtifact('MovieTicket');
  const citArtifact = await hre.artifacts.readArtifact('CIT');
  const outDir = path.join(__dirname, '..', '..', 'frontend', 'src', 'contracts');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'MovieTicket.json'),
    JSON.stringify(
      { address, abi: artifact.abi, network: hre.network.name, chainId: hre.network.config.chainId },
      null,
      2
    )
  );
  fs.writeFileSync(
    path.join(outDir, 'CIT.json'),
    JSON.stringify(
      { address: citAddress, abi: citArtifact.abi, network: hre.network.name, chainId: hre.network.config.chainId },
      null,
      2
    )
  );
  console.log('ABIs + addresses written to frontend/src/contracts/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
