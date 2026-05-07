import hre from "hardhat";

const { ethers } = hre;

async function main() {
  console.log("Deploy dei contratti Demetra...");

  const defaultPrice = ethers.parseEther("0.1");

  const DemetraNFT = await ethers.getContractFactory("DemetraNFT");
  const demetraNFT = await DemetraNFT.deploy(defaultPrice);

  await demetraNFT.waitForDeployment();

  const nftAddress = await demetraNFT.getAddress();

  console.log("DemetraNFT deployato a:");
  console.log(nftAddress);

  const DemetraAuction = await ethers.getContractFactory("DemetraAuction");

  const demetraAuction = await DemetraAuction.deploy(nftAddress);

  await demetraAuction.waitForDeployment();

  const auctionAddress = await demetraAuction.getAddress();

  console.log("DemetraAuction deployato a:");
  console.log(auctionAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});