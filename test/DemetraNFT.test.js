import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("DemetraNFT", function () {
  async function deployDemetraNFT() {
    const [owner, buyer, secondUser] = await ethers.getSigners();

    const defaultPrice = ethers.parseEther("0.1");

    const DemetraNFT = await ethers.getContractFactory("DemetraNFT");
    const demetraNFT = await DemetraNFT.deploy(defaultPrice);

    return { demetraNFT, owner, buyer, secondUser, defaultPrice };
  }

  it("Deve creare correttamente il contratto NFT", async function () {
    const { demetraNFT, owner, defaultPrice } = await deployDemetraNFT();

    expect(await demetraNFT.name()).to.equal("Demetra NFT");
    expect(await demetraNFT.symbol()).to.equal("DMTR");
    expect(await demetraNFT.defaultPrice()).to.equal(defaultPrice);
    expect(await demetraNFT.getContractOwner()).to.equal(owner.address);
  });

  it("L'admin deve poter creare un NFT", async function () {
    const { demetraNFT, owner } = await deployDemetraNFT();

    const price = ethers.parseEther("0.2");

    await demetraNFT.createNFT("ipfs://demetra-sneaker-1", price);

    expect(await demetraNFT.ownerOf(1)).to.equal(owner.address);
    expect(await demetraNFT.tokenURI(1)).to.equal("ipfs://demetra-sneaker-1");
    expect(await demetraNFT.tokenPrices(1)).to.equal(price);
    expect(await demetraNFT.tokenForSale(1)).to.equal(true);
  });

  it("Un utente normale non deve poter creare NFT", async function () {
    const { demetraNFT, buyer } = await deployDemetraNFT();

    const price = ethers.parseEther("0.2");

    await expect(
      demetraNFT.connect(buyer).createNFT("ipfs://demetra-sneaker-1", price)
    ).to.be.reverted;
  });

  it("L'admin deve poter modificare il prezzo di un NFT", async function () {
    const { demetraNFT } = await deployDemetraNFT();

    await demetraNFT.createNFT("ipfs://demetra-sneaker-1", ethers.parseEther("0.2"));

    await demetraNFT.setTokenPrice(1, ethers.parseEther("0.3"));

    expect(await demetraNFT.tokenPrices(1)).to.equal(ethers.parseEther("0.3"));
  });

  it("Un utente deve poter acquistare un NFT in vendita", async function () {
    const { demetraNFT, owner, buyer } = await deployDemetraNFT();

    const price = ethers.parseEther("0.2");

    await demetraNFT.createNFT("ipfs://demetra-sneaker-1", price);

    await demetraNFT.connect(buyer).buyNFT(1, {
      value: price
    });

    expect(await demetraNFT.ownerOf(1)).to.equal(buyer.address);
    expect(await demetraNFT.tokenForSale(1)).to.equal(false);

    const history = await demetraNFT.getPurchaseHistory(buyer.address);
    expect(history[0]).to.equal(1);
    expect(await demetraNFT.getContractOwner()).to.equal(owner.address);
  });

  it("Non deve permettere acquisto con pagamento insufficiente", async function () {
    const { demetraNFT, buyer } = await deployDemetraNFT();

    await demetraNFT.createNFT("ipfs://demetra-sneaker-1", ethers.parseEther("0.2"));

    await expect(
      demetraNFT.connect(buyer).buyNFT(1, {
        value: ethers.parseEther("0.1")
      })
    ).to.be.revertedWith("Pagamento insufficiente");
  });

  it("Il proprietario dell'NFT deve poter trasferire NFT a un altro utente", async function () {
    const { demetraNFT, owner, secondUser } = await deployDemetraNFT();

    await demetraNFT.createNFT("ipfs://demetra-sneaker-1", ethers.parseEther("0.2"));

    await demetraNFT.transferNFT(secondUser.address, 1);

    expect(await demetraNFT.ownerOf(1)).to.equal(secondUser.address);
    expect(await demetraNFT.tokenForSale(1)).to.equal(false);
    expect(await demetraNFT.getContractOwner()).to.equal(owner.address);
  });
});