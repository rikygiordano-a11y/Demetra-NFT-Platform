// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./DemetraNFT.sol";

contract DemetraAuction is Ownable, ReentrancyGuard {
    uint256 public constant CLAIM_GRACE_PERIOD = 3 days;

    struct Auction {
        uint256 tokenId;
        address seller;
        uint256 minimumPrice;
        uint256 highestBid;
        address highestBidder;
        uint256 endTime;
        uint256 claimDeadline;
        bool active;
        bool claimed;
        bool cancelled;
    }

    DemetraNFT public demetraNFT;
    uint256 public nextAuctionId;

    mapping(uint256 => Auction) public auctions;

    // Totale offerto da ogni utente per una determinata asta
    mapping(uint256 => mapping(address => uint256)) public bids;

    // Fondi che ogni indirizzo può ritirare in sicurezza
    mapping(address => uint256) public pendingWithdrawals;

    event AuctionCreated(
        uint256 indexed auctionId,
        uint256 indexed tokenId,
        uint256 minimumPrice,
        uint256 endTime,
        uint256 claimDeadline
    );

    event BidPlaced(
        uint256 indexed auctionId,
        address indexed bidder,
        uint256 totalBid
    );

    event AuctionClaimed(
        uint256 indexed auctionId,
        address indexed winner,
        uint256 indexed tokenId,
        uint256 winningBid
    );

    event BidRefundRequested(
        uint256 indexed auctionId,
        address indexed bidder,
        uint256 amount
    );

    event FundsWithdrawn(
        address indexed user,
        uint256 amount
    );

    event UnsoldNFTRecovered(
        uint256 indexed auctionId,
        address indexed seller,
        uint256 indexed tokenId
    );

    event ExpiredAuctionClosed(
        uint256 indexed auctionId,
        address indexed seller,
        uint256 indexed tokenId
    );

    constructor(address _demetraNFTAddress) Ownable(msg.sender) {
        require(
            _demetraNFTAddress != address(0),
            "Indirizzo NFT non valido"
        );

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
        require(
            demetraNFT.ownerOf(tokenId) == msg.sender,
            "Demetra non possiede questo NFT"
        );

        demetraNFT.transferFrom(
            msg.sender,
            address(this),
            tokenId
        );

        uint256 auctionId = nextAuctionId;
        nextAuctionId++;

        uint256 endTime = block.timestamp + durationInSeconds;
        uint256 claimDeadline = endTime + CLAIM_GRACE_PERIOD;

        auctions[auctionId] = Auction({
            tokenId: tokenId,
            seller: msg.sender,
            minimumPrice: minimumPrice,
            highestBid: 0,
            highestBidder: address(0),
            endTime: endTime,
            claimDeadline: claimDeadline,
            active: true,
            claimed: false,
            cancelled: false
        });

        emit AuctionCreated(
            auctionId,
            tokenId,
            minimumPrice,
            endTime,
            claimDeadline
        );
    }

    function placeBid(uint256 auctionId) external payable {
        Auction storage auction = auctions[auctionId];

        require(auction.active, "Asta non attiva");
        require(
            block.timestamp < auction.endTime,
            "Asta terminata"
        );
        require(msg.value > 0, "Offerta non valida");
        require(
            msg.sender != auction.seller,
            "Il venditore non puo offrire"
        );

        /*
         * Il nuovo totale include anche le offerte precedenti
         * dello stesso utente.
         *
         * Esempio:
         * prima offerta 0.3 ETH;
         * seconda offerta 0.5 ETH;
         * totale effettivo 0.8 ETH.
         */
        uint256 newTotalBid =
            bids[auctionId][msg.sender] + msg.value;

        require(
            newTotalBid >= auction.minimumPrice,
            "Offerta sotto il prezzo minimo"
        );

        require(
            newTotalBid > auction.highestBid,
            "Offerta troppo bassa"
        );

        bids[auctionId][msg.sender] = newTotalBid;
        auction.highestBid = newTotalBid;
        auction.highestBidder = msg.sender;

        emit BidPlaced(
            auctionId,
            msg.sender,
            newTotalBid
        );
    }

    function claimNFT(
        uint256 auctionId
    ) external nonReentrant {
        Auction storage auction = auctions[auctionId];

        require(auction.active, "Asta non attiva");
        require(
            block.timestamp >= auction.endTime,
            "Asta ancora in corso"
        );
        require(
            block.timestamp <= auction.claimDeadline,
            "Tempo per il riscatto scaduto"
        );
        require(
            auction.highestBidder == msg.sender,
            "Non sei il vincitore"
        );
        require(!auction.claimed, "NFT gia riscattato");

        uint256 winningBid = auction.highestBid;

        // Checks-effects-interactions
        auction.active = false;
        auction.claimed = true;

        bids[auctionId][msg.sender] = 0;

        /*
         * Il contratto non invia immediatamente gli ETH.
         * Registra il credito del seller, che potrà ritirarlo
         * con withdrawFunds().
         */
        pendingWithdrawals[auction.seller] += winningBid;

        demetraNFT.transferFrom(
            address(this),
            msg.sender,
            auction.tokenId
        );

        emit AuctionClaimed(
            auctionId,
            msg.sender,
            auction.tokenId,
            winningBid
        );
    }

    /*
     * Permette al seller di recuperare l'NFT quando
     * l'asta è terminata senza alcuna offerta.
     */
    function recoverUnsoldNFT(
        uint256 auctionId
    ) external nonReentrant {
        Auction storage auction = auctions[auctionId];

        require(auction.active, "Asta non attiva");
        require(
            block.timestamp >= auction.endTime,
            "Asta ancora in corso"
        );
        require(
            msg.sender == auction.seller,
            "Solo il venditore"
        );
        require(
            auction.highestBidder == address(0),
            "Sono presenti offerte"
        );
        require(
            auction.highestBid == 0,
            "Sono presenti offerte"
        );

        auction.active = false;
        auction.claimed = true;
        auction.cancelled = true;

        demetraNFT.transferFrom(
            address(this),
            auction.seller,
            auction.tokenId
        );

        emit UnsoldNFTRecovered(
            auctionId,
            auction.seller,
            auction.tokenId
        );
    }

    /*
     * Se il vincitore non riscatta entro il periodo previsto,
     * il seller può chiudere l'asta e recuperare l'NFT.
     *
     * Il vincitore potrà poi recuperare i suoi ETH
     * tramite refundBid() e withdrawFunds().
     */
    function closeExpiredAuction(
        uint256 auctionId
    ) external nonReentrant {
        Auction storage auction = auctions[auctionId];

        require(auction.active, "Asta non attiva");
        require(
            msg.sender == auction.seller ||
                msg.sender == owner(),
            "Non autorizzato"
        );
        require(
            block.timestamp > auction.claimDeadline,
            "Periodo di riscatto non terminato"
        );
        require(
            auction.highestBidder != address(0),
            "Asta senza offerte"
        );

        auction.active = false;
        auction.claimed = true;
        auction.cancelled = true;

        demetraNFT.transferFrom(
            address(this),
            auction.seller,
            auction.tokenId
        );

        emit ExpiredAuctionClosed(
            auctionId,
            auction.seller,
            auction.tokenId
        );
    }

    /*
     * Dopo la fine dell'asta, gli utenti che non hanno vinto
     * possono richiedere il rimborso.
     *
     * Se l'asta è stata annullata per mancato riscatto,
     * anche il vincitore può recuperare la propria offerta.
     */
    function refundBid(uint256 auctionId) external {
        Auction storage auction = auctions[auctionId];

        require(
            block.timestamp >= auction.endTime,
            "Asta ancora in corso"
        );

        uint256 amount = bids[auctionId][msg.sender];

        require(
            amount > 0,
            "Nessuna offerta da rimborsare"
        );

        if (msg.sender == auction.highestBidder) {
            require(
                auction.cancelled,
                "Il vincitore non puo chiedere il rimborso"
            );
        }

        bids[auctionId][msg.sender] = 0;
        pendingWithdrawals[msg.sender] += amount;

        emit BidRefundRequested(
            auctionId,
            msg.sender,
            amount
        );
    }

    /*
     * Pattern pull-withdraw:
     * ogni utente ritira autonomamente i propri fondi.
     */
    function withdrawFunds() external nonReentrant {
        uint256 amount = pendingWithdrawals[msg.sender];

        require(amount > 0, "Nessun fondo da ritirare");

        pendingWithdrawals[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{
            value: amount
        }("");

        require(success, "Trasferimento ETH fallito");

        emit FundsWithdrawn(msg.sender, amount);
    }

    function getAuction(
        uint256 auctionId
    ) external view returns (Auction memory) {
        return auctions[auctionId];
    }
}