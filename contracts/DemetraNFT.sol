// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract DemetraNFT is ERC721, Ownable {
    uint256 private nextTokenId;
    uint256 public defaultPrice;

    mapping(uint256 => string) private tokenURIs;
    mapping(uint256 => uint256) public tokenPrices;
    mapping(uint256 => bool) public tokenForSale;
    mapping(address => uint256[]) private purchaseHistory;

    event NFTCreated(uint256 tokenId, address owner, string tokenURI, uint256 price);
    event NFTPriceUpdated(uint256 tokenId, uint256 newPrice);
    event NFTSaleStatusUpdated(uint256 tokenId, bool forSale);
    event NFTPurchased(uint256 tokenId, address buyer, address seller, uint256 price);

    constructor(uint256 _defaultPrice) ERC721("Demetra NFT", "DMTR") Ownable(msg.sender) {
        defaultPrice = _defaultPrice;
        nextTokenId = 1;
    }

    function createNFT(string memory _tokenURI, uint256 _price) external onlyOwner {
        require(bytes(_tokenURI).length > 0, "Token URI obbligatorio");
        require(_price > 0, "Il prezzo deve essere maggiore di zero");

        uint256 tokenId = nextTokenId;
        nextTokenId++;

        _safeMint(owner(), tokenId);

        tokenURIs[tokenId] = _tokenURI;
        tokenPrices[tokenId] = _price;
        tokenForSale[tokenId] = true;

        emit NFTCreated(tokenId, owner(), _tokenURI, _price);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return tokenURIs[tokenId];
    }

    function setTokenPrice(uint256 tokenId, uint256 newPrice) external onlyOwner {
        _requireOwned(tokenId);
        require(newPrice > 0, "Il prezzo deve essere maggiore di zero");

        tokenPrices[tokenId] = newPrice;

        emit NFTPriceUpdated(tokenId, newPrice);
    }

    function setForSale(uint256 tokenId, bool forSale) external {
        _requireOwned(tokenId);
        require(ownerOf(tokenId) == msg.sender || msg.sender == owner(), "Non autorizzato");

        tokenForSale[tokenId] = forSale;

        emit NFTSaleStatusUpdated(tokenId, forSale);
    }

    function buyNFT(uint256 tokenId) external payable {
        _requireOwned(tokenId);

        address seller = ownerOf(tokenId);
        uint256 price = tokenPrices[tokenId];

        require(tokenForSale[tokenId], "NFT non in vendita");
        require(msg.sender != seller, "Non puoi acquistare il tuo NFT");
        require(msg.value >= price, "Pagamento insufficiente");

        tokenForSale[tokenId] = false;
        purchaseHistory[msg.sender].push(tokenId);

        _transfer(seller, msg.sender, tokenId);

        payable(seller).transfer(price);

        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }

        emit NFTPurchased(tokenId, msg.sender, seller, price);
    }

    function transferNFT(address to, uint256 tokenId) external {
        require(to != address(0), "Indirizzo non valido");
        require(ownerOf(tokenId) == msg.sender, "Non sei proprietario dell'NFT");

        tokenForSale[tokenId] = false;
        _transfer(msg.sender, to, tokenId);
    }

    function getPurchaseHistory(address user) external view returns (uint256[] memory) {
        return purchaseHistory[user];
    }

    function getNextTokenId() external view returns (uint256) {
        return nextTokenId;
    }

    function getContractOwner() external view returns (address) {
        return owner();
    }
}