import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("DemetraAuction", function () {
  async function deployAll() {
    const [owner, bidderOne, bidderTwo] = await ethers.getSigners();

    const DemetraNFT = await ethers.getContractFactory("DemetraNFT");
    const demetraNFT = await DemetraNFT.deploy(ethers.parseEther("0.1"));

    const DemetraAuction = await ethers.getContractFactory("DemetraAuction");
    const demetraAuction = await DemetraAuction.deploy(await demetraNFT.getAddress());

    await demetraNFT.createNFT("ipfs://demetra-auction-sneaker", ethers.parseEther("0.5"));

    return { demetraNFT, demetraAuction, owner, bidderOne, bidderTwo };
  }

  it("Deve creare correttamente il contratto delle aste", async function () {
    const { demetraNFT, demetraAuction } = await deployAll();

    expect(await demetraAuction.demetraNFT()).to.equal(await demetraNFT.getAddress());
    expect(await demetraAuction.nextAuctionId()).to.equal(1);
  });

  it("L'admin deve poter creare un'asta", async function () {
    const { demetraNFT, demetraAuction } = await deployAll();

    await demetraNFT.approve(await demetraAuction.getAddress(), 1);

    await demetraAuction.createAuction(1, ethers.parseEther("0.2"), 3600);

    const auction = await demetraAuction.getAuction(1);

    expect(auction.tokenId).to.equal(1);
    expect(auction.minimumPrice).to.equal(ethers.parseEther("0.2"));
    expect(auction.active).to.equal(true);
    expect(await demetraNFT.ownerOf(1)).to.equal(await demetraAuction.getAddress());
  });

  it("Un utente deve poter fare un'offerta valida", async function () {
    const { demetraNFT, demetraAuction, bidderOne } = await deployAll();

    await demetraNFT.approve(await demetraAuction.getAddress(), 1);
    await demetraAuction.createAuction(1, ethers.parseEther("0.2"), 3600);

    await demetraAuction.connect(bidderOne).placeBid(1, {
      value: ethers.parseEther("0.3")
    });

    const auction = await demetraAuction.getAuction(1);

    expect(auction.highestBidder).to.equal(bidderOne.address);
    expect(auction.highestBid).to.equal(ethers.parseEther("0.3"));
  });

  it("Non deve accettare offerte inferiori al prezzo minimo", async function () {
    const { demetraNFT, demetraAuction, bidderOne } = await deployAll();

    await demetraNFT.approve(await demetraAuction.getAddress(), 1);
    await demetraAuction.createAuction(1, ethers.parseEther("0.2"), 3600);

    await expect(
      demetraAuction.connect(bidderOne).placeBid(1, {
        value: ethers.parseEther("0.1")
      })
    ).to.be.revertedWith("Offerta sotto il prezzo minimo");
  });

  it("Non deve accettare offerte piu' basse della migliore offerta", async function () {
    const { demetraNFT, demetraAuction, bidderOne, bidderTwo } = await deployAll();

    await demetraNFT.approve(await demetraAuction.getAddress(), 1);
    await demetraAuction.createAuction(1, ethers.parseEther("0.2"), 3600);

    await demetraAuction.connect(bidderOne).placeBid(1, {
      value: ethers.parseEther("0.4")
    });

    await expect(
      demetraAuction.connect(bidderTwo).placeBid(1, {
        value: ethers.parseEther("0.3")
      })
    ).to.be.revertedWith("Offerta troppo bassa");
  });

  it("Il vincitore deve poter riscattare l'NFT alla fine dell'asta", async function () {
    const { demetraNFT, demetraAuction, bidderOne } = await deployAll();

    await demetraNFT.approve(await demetraAuction.getAddress(), 1);
    await demetraAuction.createAuction(1, ethers.parseEther("0.2"), 10);

    await demetraAuction.connect(bidderOne).placeBid(1, {
      value: ethers.parseEther("0.4")
    });

    await ethers.provider.send("evm_increaseTime", [11]);
    await ethers.provider.send("evm_mine", []);

    await demetraAuction.connect(bidderOne).claimNFT(1);

    expect(await demetraNFT.ownerOf(1)).to.equal(bidderOne.address);

    const auction = await demetraAuction.getAuction(1);

    expect(auction.active).to.equal(false);
    expect(auction.claimed).to.equal(true);
  });

  it("Gli utenti perdenti devono poter ricevere il rimborso", async function () {
    const { demetraNFT, demetraAuction, bidderOne, bidderTwo } = await deployAll();

    await demetraNFT.approve(await demetraAuction.getAddress(), 1);
    await demetraAuction.createAuction(1, ethers.parseEther("0.2"), 10);

    await demetraAuction.connect(bidderOne).placeBid(1, {
      value: ethers.parseEther("0.3")
    });

    await demetraAuction.connect(bidderTwo).placeBid(1, {
      value: ethers.parseEther("0.5")
    });

    await ethers.provider.send("evm_increaseTime", [11]);
    await ethers.provider.send("evm_mine", []);

    await demetraAuction.connect(bidderOne).refundBid(1);

    expect(await demetraAuction.bids(1, bidderOne.address)).to.equal(0);
  });
});