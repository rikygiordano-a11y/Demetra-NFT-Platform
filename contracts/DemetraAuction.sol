// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./DemetraNFT.sol";

contract DemetraAuction is Ownable {
    struct Auction {
        uint256 tokenId;
        address seller;
        uint256 minimumPrice;
        uint256 highestBid;
        address highestBidder;
        uint256 endTime;
        bool active;
        bool claimed;
    }

    DemetraNFT public demetraNFT;
    uint256 public nextAuctionId;

    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => mapping(address => uint256)) public bids;

    event AuctionCreated(uint256 auctionId, uint256 tokenId, uint256 minimumPrice, uint256 endTime);
    event BidPlaced(uint256 auctionId, address bidder, uint256 amount);
    event AuctionClaimed(uint256 auctionId, address winner, uint256 tokenId);
    event BidRefunded(uint256 auctionId, address bidder, uint256 amount);

    constructor(address _demetraNFTAddress) Ownable(msg.sender) {
        require(_demetraNFTAddress != address(0), "Indirizzo NFT non valido");

        demetraNFT = DemetraNFT(_demetraNFTAddress);
        nextAuctionId = 1;
    }

    function createAuction(
        uint256 tokenId,
        uint256 minimumPrice,
        uint256 durationInSeconds
    ) external onlyOwner {
        require(minimumPrice > 0, "Prezzo minimo non valido");
        require(durationInSeconds > 0, "Durata non valida");
        require(demetraNFT.ownerOf(tokenId) == msg.sender, "Demetra non possiede questo NFT");

        demetraNFT.transferFrom(msg.sender, address(this), tokenId);

        uint256 auctionId = nextAuctionId;
        nextAuctionId++;

        auctions[auctionId] = Auction({
            tokenId: tokenId,
            seller: msg.sender,
            minimumPrice: minimumPrice,
            highestBid: 0,
            highestBidder: address(0),
            endTime: block.timestamp + durationInSeconds,
            active: true,
            claimed: false
        });

        emit AuctionCreated(auctionId, tokenId, minimumPrice, block.timestamp + durationInSeconds);
    }

    function placeBid(uint256 auctionId) external payable {
        Auction storage auction = auctions[auctionId];

        require(auction.active, "Asta non attiva");
        require(block.timestamp < auction.endTime, "Asta terminata");
        require(msg.value >= auction.minimumPrice, "Offerta sotto il prezzo minimo");
        require(msg.value > auction.highestBid, "Offerta troppo bassa");
        require(msg.sender != auction.seller, "Il venditore non puo' offrire");

        bids[auctionId][msg.sender] += msg.value;

        auction.highestBid = msg.value;
        auction.highestBidder = msg.sender;

        emit BidPlaced(auctionId, msg.sender, msg.value);
    }

    function claimNFT(uint256 auctionId) external {
        Auction storage auction = auctions[auctionId];

        require(auction.active, "Asta non attiva");
        require(block.timestamp >= auction.endTime, "Asta ancora in corso");
        require(auction.highestBidder == msg.sender, "Non sei il vincitore");
        require(!auction.claimed, "NFT gia' riscattato");

        auction.active = false;
        auction.claimed = true;

        demetraNFT.transferFrom(address(this), msg.sender, auction.tokenId);

        payable(auction.seller).transfer(auction.highestBid);

        emit AuctionClaimed(auctionId, msg.sender, auction.tokenId);
    }

    function refundBid(uint256 auctionId) external {
        Auction storage auction = auctions[auctionId];

        require(block.timestamp >= auction.endTime, "Asta ancora in corso");
        require(msg.sender != auction.highestBidder, "Il vincitore non puo' chiedere rimborso");

        uint256 amount = bids[auctionId][msg.sender];

        require(amount > 0, "Nessuna offerta da rimborsare");

        bids[auctionId][msg.sender] = 0;

        payable(msg.sender).transfer(amount);

        emit BidRefunded(auctionId, msg.sender, amount);
    }

    function getAuction(uint256 auctionId) external view returns (Auction memory) {
        return auctions[auctionId];
    }
}