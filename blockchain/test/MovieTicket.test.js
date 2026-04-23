const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('MovieTicket', function () {
  let contract, owner, buyer;

  beforeEach(async function () {
    [owner, buyer] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory('MovieTicket');
    contract = await Factory.deploy(owner.address);
    await contract.waitForDeployment();
  });

  it('mints a ticket and marks the seat as taken', async function () {
    const price = ethers.parseEther('0.01');
    await expect(
      contract.connect(buyer).mintTicket(buyer.address, 'show-1', 'A1', 'ipfs://demo', { value: price })
    ).to.emit(contract, 'TicketMinted');

    expect(await contract.ownerOf(1)).to.equal(buyer.address);
    expect(await contract.seatTaken('show-1', 'A1')).to.equal(true);
  });

  it('prevents double-booking the same seat', async function () {
    const price = ethers.parseEther('0.01');
    await contract.connect(buyer).mintTicket(buyer.address, 'show-1', 'A1', 'ipfs://demo', { value: price });
    await expect(
      contract.connect(buyer).mintTicket(buyer.address, 'show-1', 'A1', 'ipfs://demo', { value: price })
    ).to.be.revertedWith('seat already minted');
  });

  it('mints a batch of seats', async function () {
    const price = ethers.parseEther('0.02');
    const tx = await contract
      .connect(buyer)
      .mintBatch(buyer.address, 'show-2', ['B1', 'B2'], 'ipfs://demo', { value: price });
    await tx.wait();
    expect(await contract.seatTaken('show-2', 'B1')).to.equal(true);
    expect(await contract.seatTaken('show-2', 'B2')).to.equal(true);
  });
});
