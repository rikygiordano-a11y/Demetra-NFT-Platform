import { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";

import {
  NFT_CONTRACT_ADDRESS,
  AUCTION_CONTRACT_ADDRESS
} from "./contracts";

import type {
  DemetraNFT,
  DemetraAuction
} from "./typechain-types";

import {
  DemetraNFT__factory,
  DemetraAuction__factory
} from "./typechain-types";

import "./App.css";

type NFTItem = {
  tokenId: number;
  tokenURI: string;
  owner: string;
  price: string;
  forSale: boolean;
  image?: string;
  name?: string;
  description?: string;
};

type AuctionItem = {
  auctionId: number;
  tokenId: number;
  seller: string;
  minimumPrice: string;
  highestBid: string;
  highestBidder: string;
  endTime: number;
  claimDeadline: number;
  active: boolean;
  claimed: boolean;
  cancelled: boolean;
};

type MetaMaskProvider = ethers.Eip1193Provider & {
  on?: (
    event: string,
    listener: (...args: unknown[]) => void
  ) => void;

  removeListener?: (
    event: string,
    listener: (...args: unknown[]) => void
  ) => void;
};

type EthereumWindow = Window &
  typeof globalThis & {
    ethereum?: MetaMaskProvider;
  };

async function getSepoliaReadProvider(): Promise<ethers.Provider> {
  const ethereum =
    (window as EthereumWindow).ethereum;

  if (ethereum) {
    try {
      const browserProvider =
        new ethers.BrowserProvider(ethereum);

      const network =
        await browserProvider.getNetwork();

      if (network.chainId === 11155111n) {
        return browserProvider;
      }
    } catch (error) {
      console.warn(
        "MetaMask non disponibile per la lettura, uso provider Sepolia.",
        error
      );
    }
  }

  return ethers.getDefaultProvider("sepolia");
}

function App() {
  const [walletAddress, setWalletAddress] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const [contract, setContract] =
    useState<DemetraNFT | null>(null);

  const [auctionContract, setAuctionContract] =
    useState<DemetraAuction | null>(null);

  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [isLoadingNFTs, setIsLoadingNFTs] =
    useState(true);

  const [auctions, setAuctions] =
    useState<AuctionItem[]>([]);

  const [isLoadingAuctions, setIsLoadingAuctions] =
    useState(false);

  const [bidAmounts, setBidAmounts] =
    useState<Record<number, string>>({});

  const [history, setHistory] =
    useState<number[]>([]);

  const [tokenURI, setTokenURI] =
    useState("");

  const [nftPrice, setNftPrice] =
    useState("");

  const [transferAddress, setTransferAddress] =
    useState("");

  const [transferTokenId, setTransferTokenId] =
    useState("");

  const [auctionTokenId, setAuctionTokenId] =
    useState("");

  const [auctionMinimumPrice, setAuctionMinimumPrice] =
    useState("");

  const [auctionDurationHours, setAuctionDurationHours] =
    useState("");

  const [isCreatingAuction, setIsCreatingAuction] =
    useState(false);

  const [activeSection, setActiveSection] =
    useState<
      "marketplace" | "create" | "wallet" | "auctions"
    >("marketplace");

  function shortenAddress(address: string) {
    if (!address) return "";

    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  function resolveIPFS(uri: string) {
    if (uri.startsWith("ipfs://")) {
      return uri.replace(
        "ipfs://",
        "https://ipfs.io/ipfs/"
      );
    }

    return uri;
  }

  function formatDate(timestamp: number) {
    return new Date(timestamp * 1000).toLocaleString(
      "it-IT"
    );
  }

  async function loadMetadata(uri: string) {
    try {
      const resolvedURI = resolveIPFS(uri);

      if (!resolvedURI.startsWith("http")) {
        return null;
      }

      const response = await fetch(resolvedURI);

      if (!response.ok) {
        return null;
      }

      const metadata = await response.json();

      return {
        name: metadata.name,
        description: metadata.description,
        image: metadata.image
          ? resolveIPFS(metadata.image)
          : undefined
      };
    } catch {
      return null;
    }
  }

  const loadNFTs = useCallback(async () => {
    setIsLoadingNFTs(true);

    try {
      const provider =
        await getSepoliaReadProvider();

      const readContract =
        DemetraNFT__factory.connect(
          NFT_CONTRACT_ADDRESS,
          provider
        );

      const nextTokenId =
        await readContract.getNextTokenId();

      const totalNFTs =
        Number(nextTokenId);

      const tokenIds =
        Array.from(
          {
            length: Math.max(
              totalNFTs - 1,
              0
            )
          },
          (_, index) => index + 1
        );

      const results =
        await Promise.all(
          tokenIds.map(
            async (
              tokenId
            ): Promise<NFTItem | null> => {
              try {
                const [
                  owner,
                  uri,
                  price,
                  forSale
                ] = await Promise.all([
                  readContract.ownerOf(tokenId),
                  readContract.tokenURI(tokenId),
                  readContract.tokenPrices(tokenId),
                  readContract.tokenForSale(tokenId)
                ]);

                const metadata =
                  await loadMetadata(uri);

                return {
                  tokenId,
                  tokenURI: uri,
                  owner,
                  price:
                    ethers.formatEther(price),
                  forSale,
                  image: metadata?.image,
                  name:
                    metadata?.name ||
                    `Demetra NFT #${tokenId}`,
                  description:
                    metadata?.description ||
                    "NFT appartenente alla collezione digitale Demetra."
                };
              } catch (error) {
                console.error(
                  `Errore NFT #${tokenId}`,
                  error
                );

                return null;
              }
            }
          )
        );

      const validNFTs =
        results.filter(
          (
            nft
          ): nft is NFTItem =>
            nft !== null
        );

      setNfts(validNFTs);
    } catch (error) {
      console.error(
        "Errore caricamento NFT:",
        error
      );
    } finally {
      setIsLoadingNFTs(false);
    }
  }, []);

  const loadAuctions = useCallback(async () => {
    setIsLoadingAuctions(true);

    try {
      const provider =
        await getSepoliaReadProvider();

      const readAuctionContract =
        DemetraAuction__factory.connect(
          AUCTION_CONTRACT_ADDRESS,
          provider
        );

      const nextAuctionId =
        await readAuctionContract.nextAuctionId();

      const totalAuctions =
        Number(nextAuctionId) - 1;

      if (totalAuctions <= 0) {
        setAuctions([]);
        return;
      }

      const auctionIds =
        Array.from(
          {
            length: totalAuctions
          },
          (_, index) => index + 1
        );

      const results =
        await Promise.all(
          auctionIds.map(
            async (
              auctionId
            ): Promise<AuctionItem | null> => {
              try {
                const auction =
                  await readAuctionContract.getAuction(
                    auctionId
                  );

                return {
                  auctionId,
                  tokenId:
                    Number(auction.tokenId),
                  seller:
                    auction.seller,
                  minimumPrice:
                    ethers.formatEther(
                      auction.minimumPrice
                    ),
                  highestBid:
                    ethers.formatEther(
                      auction.highestBid
                    ),
                  highestBidder:
                    auction.highestBidder,
                  endTime:
                    Number(auction.endTime),
                  claimDeadline:
                    Number(
                      auction.claimDeadline
                    ),
                  active:
                    auction.active,
                  claimed:
                    auction.claimed,
                  cancelled:
                    auction.cancelled
                };
              } catch (error) {
                console.error(
                  `Errore asta #${auctionId}`,
                  error
                );

                return null;
              }
            }
          )
        );

      const validAuctions =
        results.filter(
          (
            auction
          ): auction is AuctionItem =>
            auction !== null
        );

      setAuctions(validAuctions);
    } catch (error) {
      console.error(
        "Errore caricamento aste:",
        error
      );
    } finally {
      setIsLoadingAuctions(false);
    }
  }, []);

  async function setupWallet(
    requestAccess = false
  ) {
    const ethereum =
      (window as EthereumWindow).ethereum;

    if (!ethereum) {
      if (requestAccess) {
        alert(
          "MetaMask non è installato."
        );
      }

      return;
    }

    try {
      const provider =
        new ethers.BrowserProvider(
          ethereum
        );

      const accounts =
        requestAccess
          ? await provider.send(
              "eth_requestAccounts",
              []
            )
          : await provider.send(
              "eth_accounts",
              []
            );

      if (
        !accounts ||
        accounts.length === 0
      ) {
        return;
      }

      let chainId =
        await ethereum.request({
          method: "eth_chainId"
        });

      if (chainId !== "0xaa36a7") {
        if (!requestAccess) {
          console.warn(
            "MetaMask non è collegato alla rete Sepolia."
          );
          return;
        }

        try {
          await ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [
              {
                chainId: "0xaa36a7"
              }
            ]
          });
        } catch (switchError) {
          console.error(
            "Errore durante il cambio rete:",
            switchError
          );

          alert(
            "Per utilizzare Demetra devi collegare MetaMask alla rete Sepolia."
          );

          return;
        }

        chainId =
          await ethereum.request({
            method: "eth_chainId"
          });

        if (chainId !== "0xaa36a7") {
          alert(
            "Impossibile collegarsi alla rete Sepolia."
          );

          return;
        }
      }

      const activeProvider =
        new ethers.BrowserProvider(
          ethereum
        );

      const contractCode =
        await activeProvider.getCode(
          NFT_CONTRACT_ADDRESS
        );

      if (contractCode === "0x") {
        throw new Error(
          "Contratto DemetraNFT non trovato sulla rete Sepolia."
        );
      }

      const signer =
        await activeProvider.getSigner();

      const address =
        await signer.getAddress();

      const nftContract =
        DemetraNFT__factory.connect(
          NFT_CONTRACT_ADDRESS,
          signer
        );

      const auction =
        DemetraAuction__factory.connect(
          AUCTION_CONTRACT_ADDRESS,
          signer
        );

      const contractOwner =
        await nftContract.getContractOwner();

      const userIsAdmin =
        address.toLowerCase() ===
        contractOwner.toLowerCase();

      setWalletAddress(address);
      setIsAdmin(userIsAdmin);

      setContract(
        nftContract
      );

      setAuctionContract(
        auction
      );
    } catch (error) {
      console.error(
        "Errore wallet:",
        error
      );

      setWalletAddress("");
      setIsAdmin(false);
      setContract(null);
      setAuctionContract(null);

      if (requestAccess) {
        alert(
          "Errore durante la connessione a MetaMask. Verifica di essere collegato alla rete Sepolia."
        );
      }
    }
  }

  async function connectWallet() {
    await setupWallet(true);
  }

  async function disconnectWallet() {
    const ethereum =
      (window as EthereumWindow).ethereum;

    try {
      if (ethereum) {
        await ethereum.request({
          method: "wallet_revokePermissions",
          params: [
            {
              eth_accounts: {}
            }
          ]
        });
      }
    } catch (error) {
      console.error(
        "Errore durante la disconnessione da MetaMask:",
        error
      );
    } finally {
      setWalletAddress("");
      setIsAdmin(false);
      setContract(null);
      setAuctionContract(null);
      setHistory([]);
    }
  }

  useEffect(() => {
    loadNFTs();
    loadAuctions();
    setupWallet(false);
  }, [
    loadNFTs,
    loadAuctions
  ]);

  useEffect(() => {
    const ethereum =
      (window as EthereumWindow).ethereum;

    if (!ethereum) return;

    const handleAccountsChanged = (
      ...args: unknown[]
    ) => {
      const accounts =
        args[0] as string[];

      if (
        !accounts ||
        accounts.length === 0
      ) {
        setWalletAddress("");
        setIsAdmin(false);
        setContract(null);
        setAuctionContract(null);
        setHistory([]);
        return;
      }

      setupWallet(false);
    };

    const handleChainChanged = () => {
  setWalletAddress("");
  setIsAdmin(false);
  setContract(null);
  setAuctionContract(null);
  setHistory([]);

  setTimeout(() => {
    setupWallet(false);
  }, 1000);
};

    ethereum.on?.(
      "accountsChanged",
      handleAccountsChanged
    );

    ethereum.on?.(
      "chainChanged",
      handleChainChanged
    );

    return () => {
      ethereum.removeListener?.(
        "accountsChanged",
        handleAccountsChanged
      );

      ethereum.removeListener?.(
        "chainChanged",
        handleChainChanged
      );
    };
  }, [loadNFTs, loadAuctions]);

  async function createNFT() {
    if (!isAdmin) {
      alert(
        "Solo l'amministratore può creare NFT."
      );

      return;
    }

    if (!contract) {
      alert(
        "Collega prima MetaMask."
      );

      await connectWallet();

      return;
    }

    if (!tokenURI.trim()) {
      alert(
        "Inserisci il Token URI."
      );

      return;
    }

    if (
      !nftPrice ||
      Number(nftPrice) <= 0
    ) {
      alert(
        "Inserisci un prezzo valido."
      );

      return;
    }

    try {
      const tx =
        await contract.createNFT(
          tokenURI.trim(),
          ethers.parseEther(
            nftPrice
          )
        );

      await tx.wait();

      setTokenURI("");
      setNftPrice("");

      await loadNFTs();

      alert(
        "NFT creato con successo."
      );

      setActiveSection(
        "marketplace"
      );
    } catch (error) {
      console.error(error);

      alert(
        "Errore durante la creazione dell'NFT."
      );
    }
  }

  async function createAuction() {
    if (!isAdmin) {
      alert(
        "Solo l'amministratore può creare aste."
      );

      return;
    }

    if (!contract || !auctionContract) {
      alert(
        "Collega prima MetaMask."
      );

      await connectWallet();

      return;
    }

    const tokenId =
      Number(auctionTokenId);

    const minimumPrice =
      Number(auctionMinimumPrice);

    const durationHours =
      Number(auctionDurationHours);

    if (
      !auctionTokenId ||
      !Number.isInteger(tokenId) ||
      tokenId < 1
    ) {
      alert(
        "Inserisci un Token ID valido."
      );

      return;
    }

    if (
      !auctionMinimumPrice ||
      !Number.isFinite(minimumPrice) ||
      minimumPrice <= 0
    ) {
      alert(
        "Inserisci un prezzo minimo valido."
      );

      return;
    }

    if (
      !auctionDurationHours ||
      !Number.isFinite(durationHours) ||
      durationHours <= 0
    ) {
      alert(
        "Inserisci una durata valida."
      );

      return;
    }

    try {
      setIsCreatingAuction(true);

      const nftOwner =
        await contract.ownerOf(
          tokenId
        );

      if (
        nftOwner.toLowerCase() !==
        walletAddress.toLowerCase()
      ) {
        alert(
          "Il wallet collegato non è proprietario di questo NFT."
        );

        return;
      }

      const isForSale =
        await contract.tokenForSale(
          tokenId
        );

      if (isForSale) {
        const saleTx =
          await contract.setForSale(
            tokenId,
            false
          );

        await saleTx.wait();
      }

      const approvalTx =
        await contract.approveForAuction(
          AUCTION_CONTRACT_ADDRESS,
          tokenId
        );

      await approvalTx.wait();

      const durationInSeconds =
        Math.floor(
          durationHours * 60 * 60
        );

      if (durationInSeconds < 1) {
        alert(
          "La durata dell'asta è troppo breve."
        );

        return;
      }

      const auctionTx =
        await auctionContract.createAuction(
          tokenId,
          ethers.parseEther(
            auctionMinimumPrice
          ),
          durationInSeconds
        );

      await auctionTx.wait();

      setAuctionTokenId("");
      setAuctionMinimumPrice("");
      setAuctionDurationHours("");

      await Promise.all([
        loadNFTs(),
        loadAuctions()
      ]);

      alert(
        "Asta creata con successo."
      );
    } catch (error) {
      console.error(
        "Errore creazione asta:",
        error
      );

      alert(
        "Errore durante la creazione dell'asta. Controlla il Token ID, il wallet e le autorizzazioni."
      );
    } finally {
      setIsCreatingAuction(false);
    }
  }

  async function buyNFT(
    nft: NFTItem
  ) {
    const activeContract =
      contract;

    if (!activeContract) {
      await connectWallet();

      alert(
        "Wallet collegato. Premi nuovamente Acquista per confermare l'operazione."
      );

      return;
    }

    if (!nft.forSale) {
      alert(
        "Questo NFT non è attualmente in vendita."
      );

      return;
    }

    try {
      const price =
        await activeContract.tokenPrices(
          nft.tokenId
        );

      const tx =
        await activeContract.buyNFT(
          nft.tokenId,
          {
            value: price
          }
        );

      await tx.wait();

      alert(
        `NFT #${nft.tokenId} acquistato con successo.`
      );

      await loadNFTs();
      await loadHistory();
    } catch (error) {
      console.error(error);

      alert(
        "Errore durante l'acquisto dell'NFT."
      );
    }
  }

  async function placeBid(
    auctionId: number
  ) {
    if (!auctionContract) {
      alert(
        "Collega prima MetaMask."
      );

      await connectWallet();

      return;
    }

    const bidAmount =
      bidAmounts[auctionId];

    if (
      !bidAmount ||
      Number(bidAmount) <= 0
    ) {
      alert(
        "Inserisci un'offerta valida."
      );

      return;
    }

    try {
      const tx =
        await auctionContract.placeBid(
          auctionId,
          {
            value:
              ethers.parseEther(
                bidAmount
              )
          }
        );

      await tx.wait();

      setBidAmounts(
        (previous) => ({
          ...previous,
          [auctionId]: ""
        })
      );

      alert(
        "Offerta effettuata con successo."
      );

      await loadAuctions();
    } catch (error) {
      console.error(error);

      alert(
        "Errore durante l'offerta."
      );
    }
  }

  async function claimAuctionNFT(
    auctionId: number
  ) {
    if (!auctionContract) {
      alert(
        "Collega prima MetaMask."
      );

      return;
    }

    try {
      const tx =
        await auctionContract.claimNFT(
          auctionId
        );

      await tx.wait();

      alert(
        "NFT riscattato con successo."
      );

      await loadAuctions();
      await loadNFTs();
    } catch (error) {
      console.error(error);

      alert(
        "Non è stato possibile riscattare l'NFT."
      );
    }
  }

  async function refundBid(
    auctionId: number
  ) {
    if (!auctionContract) {
      alert(
        "Collega prima MetaMask."
      );

      return;
    }

    try {
      const tx =
        await auctionContract.refundBid(
          auctionId
        );

      await tx.wait();

      alert(
        "Rimborso registrato. Ora puoi ritirare i fondi."
      );

      await loadAuctions();
    } catch (error) {
      console.error(error);

      alert(
        "Nessun rimborso disponibile."
      );
    }
  }

  async function withdrawAuctionFunds() {
    if (!auctionContract) {
      alert(
        "Collega prima MetaMask."
      );

      return;
    }

    try {
      const tx =
        await auctionContract.withdrawFunds();

      await tx.wait();

      alert(
        "Fondi ritirati con successo."
      );
    } catch (error) {
      console.error(error);

      alert(
        "Nessun fondo disponibile da ritirare."
      );
    }
  }

  async function transferNFT() {
    if (!contract) {
      alert(
        "Collega prima MetaMask."
      );

      return;
    }

    if (
      !ethers.isAddress(
        transferAddress
      )
    ) {
      alert(
        "Inserisci un indirizzo Ethereum valido."
      );

      return;
    }

    if (
      !transferTokenId ||
      Number(
        transferTokenId
      ) < 1
    ) {
      alert(
        "Inserisci un Token ID valido."
      );

      return;
    }

    try {
      const tx =
        await contract.transferNFT(
          transferAddress,
          transferTokenId
        );

      await tx.wait();

      setTransferAddress("");
      setTransferTokenId("");

      await loadNFTs();

      alert(
        "NFT trasferito con successo."
      );
    } catch (error) {
      console.error(error);

      alert(
        "Errore durante il trasferimento dell'NFT."
      );
    }
  }

  async function loadHistory() {
    if (
      !contract ||
      !walletAddress
    ) {
      return;
    }

    try {
      const result =
        await contract.getPurchaseHistory(
          walletAddress
        );

      setHistory(
        result.map(
          (id: bigint) =>
            Number(id)
        )
      );
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    if (
      contract &&
      walletAddress
    ) {
      loadHistory();
    }
  }, [
    contract,
    walletAddress
  ]);

  const NFTsForSale =
    nfts.filter(
      (nft) => nft.forSale
    );

  const ownedNFTs =
    nfts.filter(
      (nft) =>
        walletAddress &&
        nft.owner.toLowerCase() ===
          walletAddress.toLowerCase()
    );

  return (
    <div className="app">

      <nav className="navbar">

        <div
          className="brand"
          onClick={() =>
            setActiveSection(
              "marketplace"
            )
          }
        >
          DEMETRA
        </div>

        <div className="nav-links">

          <button
            onClick={() =>
              setActiveSection(
                "marketplace"
              )
            }
          >
            Marketplace
          </button>

          <button
            onClick={() =>
              setActiveSection(
                "auctions"
              )
            }
          >
            Aste
          </button>

          {isAdmin && (
            <button
              onClick={() =>
                setActiveSection(
                  "create"
                )
              }
            >
              Crea NFT
            </button>
          )}

          <button
            onClick={() =>
              setActiveSection(
                "wallet"
              )
            }
          >
            Il mio wallet
          </button>

        </div>

        {walletAddress ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}
          >
            <button
              className="wallet-button"
              onClick={() =>
                setActiveSection("wallet")
              }
            >
              {shortenAddress(walletAddress)}
            </button>

            <button
              className="wallet-button"
              onClick={disconnectWallet}
            >
              Disconnetti
            </button>
          </div>
        ) : (
          <button
            className="wallet-button"
            onClick={connectWallet}
          >
            Connetti wallet
          </button>
        )}

      </nav>

      {activeSection ===
        "marketplace" && (
        <>

          <section className="hero">

            <div className="hero-content">

              <span className="eyebrow">
                DIGITAL COLLECTIBLES
              </span>

              <h1>
                Scopri il mondo digitale di Demetra.
              </h1>

              <p>
                Colleziona, acquista e scambia NFT unici
                collegati all'ecosistema Demetra sulla
                blockchain Ethereum.
              </p>

              <div className="hero-actions">

                <button
                  className="primary-button"
                  onClick={() =>
                    document
                      .getElementById(
                        "marketplace"
                      )
                      ?.scrollIntoView({
                        behavior: "smooth"
                      })
                  }
                >
                  Esplora la collezione
                </button>

                {isAdmin && (
                  <button
                    className="secondary-button"
                    onClick={() =>
                      setActiveSection(
                        "create"
                      )
                    }
                  >
                    Crea un NFT
                  </button>
                )}

              </div>
            </div>

            <div className="hero-art">

              <div className="hero-card">

                <span>
                  DEMETRA
                </span>

                <strong>
                  COLLECTION
                </strong>

                <small>
                  Powered by Ethereum
                </small>

              </div>
            </div>

          </section>

          <section className="stats">

            <div>
              <strong>
                {nfts.length}
              </strong>
              <span>
                NFT creati
              </span>
            </div>

            <div>
              <strong>
                {NFTsForSale.length}
              </strong>
              <span>
                In vendita
              </span>
            </div>

            <div>
              <strong>
                Sepolia
              </strong>
              <span>
                Network
              </span>
            </div>

          </section>

          <section
            id="marketplace"
            className="marketplace-section"
          >

            <div className="section-heading">

              <div>

                <span className="eyebrow">
                  MARKETPLACE
                </span>

                <h2>
                  NFT in vendita
                </h2>

                <p>
                  Scopri gli asset digitali disponibili
                  nella collezione Demetra.
                </p>

              </div>

              <button
                className="refresh-button"
                onClick={loadNFTs}
                disabled={isLoadingNFTs}
              >
                {isLoadingNFTs
                  ? "Aggiornamento..."
                  : "Aggiorna"}
              </button>

            </div>

            {isLoadingNFTs ? (

              <div className="empty-state">
                Caricamento della collezione dalla blockchain...
              </div>

            ) : NFTsForSale.length === 0 ? (

              <div className="empty-state">
                Al momento non ci sono NFT in vendita.
              </div>

            ) : (

              <div className="nft-grid">

                {NFTsForSale.map(
                  (nft) => (

                    <article
                      className="nft-card"
                      key={nft.tokenId}
                    >

                      <div className="nft-image">

                        {nft.image ? (

                          <img
                            src={nft.image}
                            alt={nft.name}
                          />

                        ) : (

                          <div className="nft-placeholder">

                            <span>
                              DEMETRA
                            </span>

                            <strong>
                              #{nft.tokenId}
                            </strong>

                          </div>
                        )}

                      </div>

                      <div className="nft-content">

                        <div className="nft-top">

                          <span>
                            Demetra Collection
                          </span>

                          <span>
                            #{nft.tokenId}
                          </span>

                        </div>

                        <h3>
                          {nft.name}
                        </h3>

                        <p className="nft-description">
                          {nft.description}
                        </p>

                        <div className="owner">

                          Proprietario:

                          <strong>
                            {shortenAddress(
                              nft.owner
                            )}
                          </strong>

                        </div>

                        <div className="nft-footer">

                          <div>

                            <span>
                              Prezzo
                            </span>

                            <strong>
                              {nft.price} ETH
                            </strong>

                          </div>

                          <button
                            className="buy-button"
                            onClick={() =>
                              buyNFT(nft)
                            }
                          >
                            Acquista
                          </button>

                        </div>

                      </div>

                    </article>
                  )
                )}

              </div>
            )}

          </section>
        </>
      )}

      {activeSection ===
        "create" &&
        isAdmin && (

        <main className="page-section">

          <div className="page-heading">

            <span className="eyebrow">
              ADMIN
            </span>

            <h1>
              Crea un nuovo NFT
            </h1>

            <p>
              Area amministratore per pubblicare un nuovo
              asset digitale nella collezione Demetra.
            </p>

          </div>

          <div className="form-card">

            <label>
              Token URI
            </label>

            <input
              type="text"
              placeholder="ipfs://..."
              value={tokenURI}
              onChange={(event) =>
                setTokenURI(
                  event.target.value
                )
              }
            />

            <label>
              Prezzo di vendita
            </label>

            <div className="input-with-unit">

              <input
                type="number"
                min="0"
                step="0.001"
                placeholder="0.01"
                value={nftPrice}
                onChange={(event) =>
                  setNftPrice(
                    event.target.value
                  )
                }
              />

              <span>
                ETH
              </span>

            </div>

            <button
              className="primary-button full-button"
              onClick={createNFT}
            >
              Crea NFT
            </button>

          </div>

        </main>
      )}

      {activeSection ===
        "wallet" && (

        <main className="page-section">

          <div className="page-heading">

            <span className="eyebrow">
              PROFILE
            </span>

            <h1>
              Il mio wallet
            </h1>

            {walletAddress ? (

              <p>
                Wallet collegato:{" "}
                <strong>
                  {shortenAddress(
                    walletAddress
                  )}
                </strong>
              </p>

            ) : (

              <p>
                Collega MetaMask per visualizzare i tuoi NFT.
              </p>

            )}

          </div>

          {!walletAddress ? (

            <div className="empty-state">

              <button
                className="primary-button"
                onClick={connectWallet}
              >
                Connetti MetaMask
              </button>

            </div>

          ) : (

            <>

              <section className="wallet-section">

                <h2>
                  I miei NFT
                </h2>

                {ownedNFTs.length === 0 ? (

                  <p>
                    Non possiedi ancora NFT Demetra.
                  </p>

                ) : (

                  <div className="nft-grid">

                    {ownedNFTs.map(
                      (nft) => (

                        <article
                          className="nft-card"
                          key={nft.tokenId}
                        >

                          <div className="nft-image">

                            {nft.image ? (

                              <img
                                src={nft.image}
                                alt={nft.name}
                              />

                            ) : (

                              <div className="nft-placeholder">

                                <span>
                                  DEMETRA
                                </span>

                                <strong>
                                  #{nft.tokenId}
                                </strong>

                              </div>

                            )}

                          </div>

                          <div className="nft-content">

                            <h3>
                              {nft.name}
                            </h3>

                            <p>
                              {nft.price} ETH
                            </p>

                          </div>

                        </article>

                      )
                    )}

                  </div>

                )}

              </section>

              <section className="wallet-tools">

                <div className="form-card">

                  <h2>
                    Trasferisci NFT
                  </h2>

                  <label>
                    Token ID
                  </label>

                  <input
                    type="number"
                    min="1"
                    placeholder="Esempio: 1"
                    value={transferTokenId}
                    onChange={(event) =>
                      setTransferTokenId(
                        event.target.value
                      )
                    }
                  />

                  <label>
                    Wallet destinatario
                  </label>

                  <input
                    type="text"
                    placeholder="0x..."
                    value={transferAddress}
                    onChange={(event) =>
                      setTransferAddress(
                        event.target.value
                      )
                    }
                  />

                  <button
                    className="primary-button"
                    onClick={transferNFT}
                  >
                    Trasferisci
                  </button>

                </div>

                <div className="history-card">

                  <h2>
                    Storico acquisti
                  </h2>

                  {history.length === 0 ? (

                    <p>
                      Nessun acquisto registrato.
                    </p>

                  ) : (

                    history.map(
                      (id) => (

                        <div
                          className="history-row"
                          key={id}
                        >

                          <span>
                            NFT #{id}
                          </span>

                          <span>
                            Acquistato
                          </span>

                        </div>

                      )
                    )
                  )}

                </div>

              </section>

            </>
          )}

        </main>
      )}

      {activeSection ===
        "auctions" && (

        <main className="page-section">

          <div className="page-heading">

            <span className="eyebrow">
              LIVE AUCTIONS
            </span>

            <h1>
              Aste Demetra
            </h1>

            <p>
              Scopri gli NFT disponibili tramite asta e
              partecipa direttamente con il tuo wallet.
            </p>

          </div>

          {isAdmin && (

            <div
              className="form-card"
              style={{
                marginBottom: "30px"
              }}
            >

              <span className="eyebrow">
                ADMIN
              </span>

              <h2>
                Crea nuova asta
              </h2>

              <p>
                Seleziona un NFT di tua proprietà, imposta
                il prezzo minimo e la durata dell'asta.
              </p>

              <label>
                Token ID
              </label>

              <input
                type="number"
                min="1"
                step="1"
                placeholder="Esempio: 1"
                value={auctionTokenId}
                onChange={(event) =>
                  setAuctionTokenId(
                    event.target.value
                  )
                }
              />

              <label>
                Prezzo minimo
              </label>

              <div className="input-with-unit">

                <input
                  type="number"
                  min="0"
                  step="0.001"
                  placeholder="0.01"
                  value={auctionMinimumPrice}
                  onChange={(event) =>
                    setAuctionMinimumPrice(
                      event.target.value
                    )
                  }
                />

                <span>
                  ETH
                </span>

              </div>

              <label>
                Durata asta
              </label>

              <div className="input-with-unit">

                <input
                  type="number"
                  min="0.01"
                  step="0.1"
                  placeholder="24"
                  value={auctionDurationHours}
                  onChange={(event) =>
                    setAuctionDurationHours(
                      event.target.value
                    )
                  }
                />

                <span>
                  ore
                </span>

              </div>

              <button
                className="primary-button full-button"
                onClick={createAuction}
                disabled={isCreatingAuction}
              >
                {isCreatingAuction
                  ? "Creazione asta..."
                  : "Crea asta"}
              </button>

            </div>
          )}

          <div
            style={{
              marginBottom: "30px"
            }}
          >

            <button
              className="refresh-button"
              onClick={loadAuctions}
              disabled={isLoadingAuctions}
            >
              {isLoadingAuctions
                ? "Aggiornamento..."
                : "Aggiorna aste"}
            </button>

            {walletAddress && (

              <button
                className="secondary-button"
                onClick={withdrawAuctionFunds}
                style={{
                  marginLeft: "12px"
                }}
              >
                Ritira fondi
              </button>

            )}

          </div>

          {isLoadingAuctions ? (

            <div className="empty-state">
              Caricamento delle aste dalla blockchain...
            </div>

          ) : auctions.length === 0 ? (

            <div className="empty-state">
              Al momento non ci sono aste disponibili.
            </div>

          ) : (

            <div className="nft-grid">

              {auctions.map(
                (auction) => {

                  const now =
                    Math.floor(
                      Date.now() / 1000
                    );

                  const isEnded =
                    now >= auction.endTime;

                  const isWinner =
                    walletAddress &&
                    auction.highestBidder.toLowerCase() ===
                      walletAddress.toLowerCase();

                  return (

                    <article
                      className="nft-card"
                      key={auction.auctionId}
                    >

                      <div className="nft-image">

                        <div className="nft-placeholder">

                          <span>
                            DEMETRA AUCTION
                          </span>

                          <strong>
                            NFT #{auction.tokenId}
                          </strong>

                        </div>

                      </div>

                      <div className="nft-content">

                        <div className="nft-top">

                          <span>
                            Asta #{auction.auctionId}
                          </span>

                          <span>
                            {auction.active
                              ? "Attiva"
                              : "Terminata"}
                          </span>

                        </div>

                        <h3>
                          Demetra NFT #{auction.tokenId}
                        </h3>

                        <p className="nft-description">
                          Venditore:{" "}
                          {shortenAddress(
                            auction.seller
                          )}
                        </p>

                        <div className="owner">

                          Prezzo minimo:

                          <strong>
                            {auction.minimumPrice} ETH
                          </strong>

                        </div>

                        <div className="owner">

                          Migliore offerta:

                          <strong>
                            {auction.highestBid} ETH
                          </strong>

                        </div>

                        <div className="owner">

                          Scadenza:

                          <strong>
                            {formatDate(
                              auction.endTime
                            )}
                          </strong>

                        </div>

                        {auction.active &&
                          !isEnded && (

                          <div
                            style={{
                              marginTop: "20px"
                            }}
                          >

                            <input
                              type="number"
                              min="0"
                              step="0.001"
                              placeholder="Offerta in ETH"
                              value={
                                bidAmounts[
                                  auction.auctionId
                                ] || ""
                              }
                              onChange={(event) =>
                                setBidAmounts(
                                  (previous) => ({
                                    ...previous,
                                    [auction.auctionId]:
                                      event.target.value
                                  })
                                )
                              }
                              style={{
                                width: "100%",
                                padding: "12px",
                                marginBottom: "10px",
                                borderRadius: "10px",
                                border:
                                  "1px solid #d1d5db"
                              }}
                            />

                            <button
                              className="buy-button"
                              style={{
                                width: "100%"
                              }}
                              onClick={() =>
                                placeBid(
                                  auction.auctionId
                                )
                              }
                            >
                              Fai un'offerta
                            </button>

                          </div>

                        )}

                        {auction.active &&
                          isEnded &&
                          isWinner && (

                          <button
                            className="buy-button"
                            style={{
                              width: "100%",
                              marginTop: "20px"
                            }}
                            onClick={() =>
                              claimAuctionNFT(
                                auction.auctionId
                              )
                            }
                          >
                            Riscatta NFT
                          </button>

                        )}

                        {isEnded &&
                          walletAddress && (

                          <button
                            className="secondary-button"
                            style={{
                              width: "100%",
                              marginTop: "10px"
                            }}
                            onClick={() =>
                              refundBid(
                                auction.auctionId
                              )
                            }
                          >
                            Richiedi rimborso
                          </button>

                        )}

                      </div>

                    </article>

                  );
                }
              )}

            </div>

          )}

        </main>
      )}

      <footer>

        <strong>
          DEMETRA
        </strong>

        <p>
          NFT Marketplace decentralizzato su Ethereum.
        </p>

        <span>
          Sepolia Test Network
        </span>

      </footer>

    </div>
  );
}

export default App;