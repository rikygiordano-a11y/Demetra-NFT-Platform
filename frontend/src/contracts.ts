export const NFT_CONTRACT_ADDRESS =
  "0x20aD7dcB9CfdbB60359515DB9e69207bc1e048e9";

export const nftAbi = [
  "function createNFT(string memory tokenURI, uint256 price) public",
  "function buyNFT(uint256 tokenId) public payable",
  "function transferNFT(address to, uint256 tokenId) public",
  "function ownerOf(uint256 tokenId) public view returns(address)",
  "function tokenURI(uint256 tokenId) public view returns(string memory)",
  "function tokenPrices(uint256 tokenId) public view returns(uint256)",
  "function tokenForSale(uint256 tokenId) public view returns(bool)",
  "function getNextTokenId() public view returns(uint256)",
  "function getPurchaseHistory(address user) public view returns(uint256[] memory)"
];