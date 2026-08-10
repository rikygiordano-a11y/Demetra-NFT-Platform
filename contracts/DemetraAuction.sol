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

    // Totale offerto da ogni utente per ogni asta.
    mapping(uint256 => mapping(address => uint256)) public bids;

    // Fondi disponibili per il ritiro.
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

    constructor(address _demetraNFTAddress)
        Ownable(msg.sender)
    {
        require(
            _demetraNFTAddress != address(0),
            "Indirizzo NFT non valido"
        );

        demetraNFT = DemetraNFT(_demetraNFTAddress);

        nextAuctionId = 1;
    }

    /*
     * Crea una nuova asta.
     *
     * Solo il proprietario del contratto DemetraAuction
     * puo creare aste.
     *
     * IMPORTANTE:
     * prima di chiamare questa funzione il contratto
     * DemetraAuction deve essere autorizzato a trasferire
     * l'NFT.
     */
    function createAuction(
        uint256 tokenId,
        uint256 minimumPrice,
        uint256 durationInSeconds
    ) external onlyOwner {

        require(
            minimumPrice > 0,
            "Prezzo minimo non valido"
        );

        require(
            durationInSeconds > 0,
            "Durata non valida"
        );

        require(
            demetraNFT.ownerOf(tokenId) == msg.sender,
            "Demetra non possiede questo NFT"
        );

        /*
         * Controlliamo che il contratto Auction
         * sia autorizzato a trasferire l'NFT.
         */
        require(
            demetraNFT.getApproved(tokenId) == address(this) ||
            demetraNFT.isApprovedForAll(
                msg.sender,
                address(this)
            ),
            "Autorizza prima il contratto Auction"
        );

        /*
         * L'NFT viene custodito nel contratto
         * per tutta la durata dell'asta.
         */
        demetraNFT.transferFrom(
            msg.sender,
            address(this),
            tokenId
        );

        uint256 auctionId = nextAuctionId;

        nextAuctionId++;

        uint256 endTime =
            block.timestamp + durationInSeconds;

        uint256 claimDeadline =
            endTime + CLAIM_GRACE_PERIOD;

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

    /*
     * Effettua un'offerta.
     *
     * Se lo stesso utente offre piu volte,
     * le offerte vengono sommate.
     */
    function placeBid(
        uint256 auctionId
    ) external payable {

        Auction storage auction =
            auctions[auctionId];

        require(
            auction.active,
            "Asta non attiva"
        );

        require(
            block.timestamp < auction.endTime,
            "Asta terminata"
        );

        require(
            msg.value > 0,
            "Offerta non valida"
        );

        require(
            msg.sender != auction.seller,
            "Il venditore non puo offrire"
        );

        uint256 newTotalBid =
            bids[auctionId][msg.sender]
            + msg.value;

        require(
            newTotalBid >= auction.minimumPrice,
            "Offerta sotto il prezzo minimo"
        );

        require(
            newTotalBid > auction.highestBid,
            "Offerta troppo bassa"
        );

        bids[auctionId][msg.sender] =
            newTotalBid;

        auction.highestBid =
            newTotalBid;

        auction.highestBidder =
            msg.sender;

        emit BidPlaced(
            auctionId,
            msg.sender,
            newTotalBid
        );
    }

    /*
     * Il vincitore riscatta l'NFT
     * dopo la conclusione dell'asta.
     */
    function claimNFT(
        uint256 auctionId
    ) external nonReentrant {

        Auction storage auction =
            auctions[auctionId];

        require(
            auction.active,
            "Asta non attiva"
        );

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

        require(
            !auction.claimed,
            "NFT gia riscattato"
        );

        uint256 winningBid =
            auction.highestBid;

        uint256 tokenId =
            auction.tokenId;

        address seller =
            auction.seller;

        /*
         * CHECKS - EFFECTS - INTERACTIONS
         */

        auction.active = false;
        auction.claimed = true;

        bids[auctionId][msg.sender] = 0;

        /*
         * Il pagamento non viene inviato
         * direttamente al seller.
         *
         * Viene utilizzato il pull-payment pattern.
         */
        pendingWithdrawals[seller] +=
            winningBid;

        demetraNFT.transferFrom(
            address(this),
            msg.sender,
            tokenId
        );

        emit AuctionClaimed(
            auctionId,
            msg.sender,
            tokenId,
            winningBid
        );
    }

    /*
     * Se l'asta termina senza offerte,
     * il venditore recupera il proprio NFT.
     */
    function recoverUnsoldNFT(
        uint256 auctionId
    ) external nonReentrant {

        Auction storage auction =
            auctions[auctionId];

        require(
            auction.active,
            "Asta non attiva"
        );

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

        uint256 tokenId =
            auction.tokenId;

        address seller =
            auction.seller;

        auction.active = false;
        auction.claimed = false;
        auction.cancelled = true;

        demetraNFT.transferFrom(
            address(this),
            seller,
            tokenId
        );

        emit UnsoldNFTRecovered(
            auctionId,
            seller,
            tokenId
        );
    }

    /*
     * Se il vincitore non riscatta l'NFT entro
     * CLAIM_GRACE_PERIOD, il venditore puo
     * recuperare l'NFT.
     */
    function closeExpiredAuction(
        uint256 auctionId
    ) external nonReentrant {

        Auction storage auction =
            auctions[auctionId];

        require(
            auction.active,
            "Asta non attiva"
        );

        require(
            msg.sender == auction.seller ||
            msg.sender == owner(),
            "Non autorizzato"
        );

        require(
            block.timestamp >
            auction.claimDeadline,
            "Periodo di riscatto non terminato"
        );

        require(
            auction.highestBidder != address(0),
            "Asta senza offerte"
        );

        uint256 tokenId =
            auction.tokenId;

        address seller =
            auction.seller;

        auction.active = false;
        auction.claimed = false;
        auction.cancelled = true;

        demetraNFT.transferFrom(
            address(this),
            seller,
            tokenId
        );

        emit ExpiredAuctionClosed(
            auctionId,
            seller,
            tokenId
        );
    }

    /*
     * Gli utenti che non hanno vinto
     * possono recuperare le offerte dopo
     * la conclusione dell'asta.
     *
     * Se l'asta viene annullata per mancato
     * riscatto, anche il vincitore puo
     * recuperare la propria offerta.
     */
    function refundBid(
        uint256 auctionId
    ) external {

        Auction storage auction =
            auctions[auctionId];

        require(
            block.timestamp >= auction.endTime,
            "Asta ancora in corso"
        );

        uint256 amount =
            bids[auctionId][msg.sender];

        require(
            amount > 0,
            "Nessuna offerta da rimborsare"
        );

        if (
            msg.sender ==
            auction.highestBidder
        ) {
            require(
                auction.cancelled,
                "Il vincitore non puo chiedere il rimborso"
            );
        }

        bids[auctionId][msg.sender] = 0;

        pendingWithdrawals[msg.sender] +=
            amount;

        emit BidRefundRequested(
            auctionId,
            msg.sender,
            amount
        );
    }

    /*
     * Ritira gli ETH disponibili.
     */
    function withdrawFunds()
        external
        nonReentrant
    {
        uint256 amount =
            pendingWithdrawals[msg.sender];

        require(
            amount > 0,
            "Nessun fondo da ritirare"
        );

        pendingWithdrawals[msg.sender] = 0;

        (bool success, ) =
            payable(msg.sender).call{
                value: amount
            }("");

        require(
            success,
            "Trasferimento ETH fallito"
        );

        emit FundsWithdrawn(
            msg.sender,
            amount
        );
    }

    /*
     * Restituisce tutte le informazioni
     * relative a una determinata asta.
     */
    function getAuction(
        uint256 auctionId
    )
        external
        view
        returns (Auction memory)
    {
        return auctions[auctionId];
    }

    /*
     * Numero totale di aste create.
     *
     * Utile soprattutto per il frontend:
     * permette di caricare automaticamente
     * tutte le aste senza chiedere
     * all'utente di conoscere gli ID.
     */
    function getTotalAuctions()
        external
        view
        returns (uint256)
    {
        return nextAuctionId - 1;
    }
}