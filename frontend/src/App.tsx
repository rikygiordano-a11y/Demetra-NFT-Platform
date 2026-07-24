import { useState } from "react";
import { ethers } from "ethers";
import { NFT_CONTRACT_ADDRESS } from "./contracts";
import type { DemetraNFT } from "../../typechain-types";
import { DemetraNFT__factory } from "../../typechain-types";

type NFTItem = {
  tokenId: number;
  tokenURI: string;
  owner: string;
  price: string;
  forSale: boolean;
};

function App() {
  const [walletAddress, setWalletAddress] = useState("");

  // Contratto tipizzato tramite TypeChain: non utilizziamo più "any".
  const [contract, setContract] = useState<DemetraNFT | null>(null);

  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [isLoadingNFTs, setIsLoadingNFTs] = useState(false);
  const [history, setHistory] = useState<number[]>([]);

  const [tokenURI, setTokenURI] = useState("");
  const [nftPrice, setNftPrice] = useState("");

  const [buyTokenId, setBuyTokenId] = useState("");
  const [detailTokenId, setDetailTokenId] = useState("");
  const [selectedNFT, setSelectedNFT] = useState<NFTItem | null>(null);

  const [transferAddress, setTransferAddress] = useState("");
  const [transferTokenId, setTransferTokenId] = useState("");

  const [auctionTokenId, setAuctionTokenId] = useState("");
  const [auctionPrice, setAuctionPrice] = useState("");
  const [auctionDuration, setAuctionDuration] = useState("");

  async function connectWallet() {
    if (!(window as Window & typeof globalThis & { ethereum?: unknown }).ethereum) {
      alert("MetaMask non installato");
      return;
    }

    try {
      const ethereum = (
        window as Window &
          typeof globalThis & {
            ethereum: ethers.Eip1193Provider;
          }
      ).ethereum;

      const provider = new ethers.BrowserProvider(ethereum);

      await provider.send("eth_requestAccounts", []);

      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      const nftContract = DemetraNFT__factory.connect(
        NFT_CONTRACT_ADDRESS,
        signer
      );

      setWalletAddress(address);
      setContract(nftContract);
    } catch (error) {
      console.error(error);
      alert("Errore durante la connessione a MetaMask");
    }
  }

  async function createNFT() {
    if (!contract) {
      alert("Connetti prima MetaMask");
      return;
    }

    if (!tokenURI.trim()) {
      alert("Inserisci il Token URI");
      return;
    }

    if (!nftPrice || Number(nftPrice) <= 0) {
      alert("Inserisci un prezzo valido");
      return;
    }

    try {
      const tx = await contract.createNFT(
        tokenURI.trim(),
        ethers.parseEther(nftPrice)
      );

      await tx.wait();

      alert("NFT creato con successo");

      setTokenURI("");
      setNftPrice("");

      await loadNFTs();
    } catch (error) {
      console.error(error);
      alert("Errore durante la creazione dell'NFT");
    }
  }

  async function loadNFTs() {
    if (!contract) {
      alert("Connetti prima MetaMask");
      return;
    }

    setIsLoadingNFTs(true);

    try {
      const nextTokenId = await contract.getNextTokenId();
      const totalNFTs = Number(nextTokenId);

      const tokenIds = Array.from(
        { length: Math.max(totalNFTs - 1, 0) },
        (_, index) => index + 1
      );

      /*
       * Tutti gli NFT vengono caricati in parallelo.
       * Anche le quattro informazioni di ogni NFT vengono
       * richieste contemporaneamente con Promise.all.
       */
      const results = await Promise.all(
        tokenIds.map(async (tokenId): Promise<NFTItem | null> => {
          try {
            const [owner, uri, price, forSale] = await Promise.all([
              contract.ownerOf(tokenId),
              contract.tokenURI(tokenId),
              contract.tokenPrices(tokenId),
              contract.tokenForSale(tokenId)
            ]);

            return {
              tokenId,
              tokenURI: uri,
              owner,
              price: ethers.formatEther(price),
              forSale
            };
          } catch (error) {
            console.log(`NFT #${tokenId} non trovato`, error);
            return null;
          }
        })
      );

      const validNFTs = results.filter(
        (nft): nft is NFTItem => nft !== null
      );

      setNfts(validNFTs);
    } catch (error) {
      console.error(error);
      alert("Errore durante il caricamento degli NFT");
    } finally {
      setIsLoadingNFTs(false);
    }
  }

  async function showDetails() {
    if (!contract) {
      alert("Connetti prima MetaMask");
      return;
    }

    if (!detailTokenId || Number(detailTokenId) < 1) {
      alert("Inserisci un Token ID valido");
      return;
    }

    try {
      const id = Number(detailTokenId);

      const [owner, uri, price, forSale] = await Promise.all([
        contract.ownerOf(id),
        contract.tokenURI(id),
        contract.tokenPrices(id),
        contract.tokenForSale(id)
      ]);

      setSelectedNFT({
        tokenId: id,
        tokenURI: uri,
        owner,
        price: ethers.formatEther(price),
        forSale
      });
    } catch (error) {
      console.error(error);
      alert("NFT non trovato");
    }
  }

  async function buyNFT() {
    if (!contract) {
      alert("Connetti prima MetaMask");
      return;
    }

    if (!buyTokenId || Number(buyTokenId) < 1) {
      alert("Inserisci un Token ID valido");
      return;
    }

    try {
      const price = await contract.tokenPrices(buyTokenId);

      const tx = await contract.buyNFT(buyTokenId, {
        value: price
      });

      await tx.wait();

      alert("NFT acquistato con successo");

      setBuyTokenId("");

      await loadNFTs();
      await loadHistory();
    } catch (error) {
      console.error(error);
      alert("Errore durante l'acquisto dell'NFT");
    }
  }

  async function transferNFT() {
    if (!contract) {
      alert("Connetti prima MetaMask");
      return;
    }

    if (!ethers.isAddress(transferAddress)) {
      alert("Inserisci un indirizzo Ethereum valido");
      return;
    }

    if (!transferTokenId || Number(transferTokenId) < 1) {
      alert("Inserisci un Token ID valido");
      return;
    }

    try {
      const tx = await contract.transferNFT(
        transferAddress,
        transferTokenId
      );

      await tx.wait();

      alert("NFT trasferito con successo");

      setTransferAddress("");
      setTransferTokenId("");

      await loadNFTs();
    } catch (error) {
      console.error(error);
      alert("Errore durante il trasferimento dell'NFT");
    }
  }

  async function loadHistory() {
    if (!contract || !walletAddress) {
      alert("Connetti prima MetaMask");
      return;
    }

    try {
      const result = await contract.getPurchaseHistory(walletAddress);

      setHistory(result.map((id: bigint) => Number(id)));
    } catch (error) {
      console.error(error);
      alert("Errore durante il caricamento dello storico acquisti");
    }
  }

  function showAuctionMessage() {
    if (
      !auctionTokenId ||
      !auctionPrice ||
      !auctionDuration
    ) {
      alert("Compila tutti i campi dell'asta");
      return;
    }

    alert(
      "Il contratto DemetraAuction è stato corretto e compilato con Hardhat. Per utilizzare le aste dal frontend bisogna effettuare il deploy del nuovo contratto su Sepolia e inserire il relativo indirizzo e ABI."
    );
  }

  return (
    <div className="container">
      <header className="hero">
        <h1>Demetra NFT Marketplace</h1>

        <p>
          Piattaforma decentralizzata per acquistare, vendere, visualizzare e
          gestire NFT collegati alle collezioni sostenibili Demetra.
        </p>

        <button onClick={connectWallet}>
          {walletAddress
            ? `Wallet: ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
            : "Connetti MetaMask"}
        </button>
      </header>

      <section className="card">
        <h2>Crea nuovo NFT</h2>

        <p>
          Funzione riservata all’admin Demetra. Permette di creare un NFT ERC-721
          associato a una calzatura o collezione.
        </p>

        <input
          type="text"
          placeholder="Token URI, esempio: ipfs://demetra-sneaker-urban"
          value={tokenURI}
          onChange={(event) => setTokenURI(event.target.value)}
        />

        <input
          type="number"
          min="0"
          step="0.001"
          placeholder="Prezzo NFT in ETH, esempio: 0.01"
          value={nftPrice}
          onChange={(event) => setNftPrice(event.target.value)}
        />

        <button onClick={createNFT}>Crea NFT</button>
      </section>

      <section className="card">
        <h2>NFT in vendita</h2>

        <p>
          Questa sezione mostra gli NFT creati sulla piattaforma e indica prezzo,
          proprietario e stato di vendita.
        </p>

        <button
          onClick={loadNFTs}
          disabled={isLoadingNFTs}
        >
          {isLoadingNFTs ? "Caricamento NFT..." : "Carica NFT"}
        </button>

        {isLoadingNFTs && (
          <p className="loading-message">
            Caricamento degli NFT dalla blockchain...
          </p>
        )}

        {!isLoadingNFTs && nfts.length === 0 && (
          <p>Nessun NFT caricato.</p>
        )}

        <div className="grid">
          {nfts.map((nft) => (
            <div className="nft-card" key={nft.tokenId}>
              <h3>NFT #{nft.tokenId}</h3>

              <p>
                <strong>URI:</strong> {nft.tokenURI}
              </p>

              <p>
                <strong>Prezzo:</strong> {nft.price} ETH
              </p>

              <p>
                <strong>In vendita:</strong>{" "}
                {nft.forSale ? "Sì" : "No"}
              </p>

              <p>
                <strong>Owner:</strong>{" "}
                {nft.owner.slice(0, 8)}...
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Dettaglio NFT</h2>

        <p>
          Permette di visualizzare i dettagli di uno specifico NFT tramite il suo
          Token ID.
        </p>

        <input
          type="number"
          min="1"
          placeholder="Token ID"
          value={detailTokenId}
          onChange={(event) => setDetailTokenId(event.target.value)}
        />

        <button onClick={showDetails}>
          Mostra dettagli
        </button>

        {selectedNFT && (
          <div className="result-box">
            <h3>Dettagli NFT #{selectedNFT.tokenId}</h3>

            <p>
              <strong>URI:</strong> {selectedNFT.tokenURI}
            </p>

            <p>
              <strong>Prezzo:</strong> {selectedNFT.price} ETH
            </p>

            <p>
              <strong>In vendita:</strong>{" "}
              {selectedNFT.forSale ? "Sì" : "No"}
            </p>

            <p>
              <strong>Owner:</strong> {selectedNFT.owner}
            </p>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Acquista NFT</h2>

        <p>
          L’utente può acquistare un NFT in vendita pagando il prezzo impostato
          nel contratto.
        </p>

        <input
          type="number"
          min="1"
          placeholder="Token ID da acquistare"
          value={buyTokenId}
          onChange={(event) => setBuyTokenId(event.target.value)}
        />

        <button onClick={buyNFT}>
          Compra NFT
        </button>
      </section>

      <section className="card">
        <h2>Storico acquisti</h2>

        <p>
          Questa sezione mostra gli NFT acquistati dal wallet attualmente
          collegato.
        </p>

        <button onClick={loadHistory}>
          Carica storico
        </button>

        {history.length > 0 ? (
          <ul>
            {history.map((id) => (
              <li key={id}>
                NFT acquistato: #{id}
              </li>
            ))}
          </ul>
        ) : (
          <p>Nessun acquisto caricato.</p>
        )}
      </section>

      <section className="card">
        <h2>Trasferisci NFT</h2>

        <p>
          Il proprietario di un NFT può trasferirlo a un altro indirizzo
          Ethereum.
        </p>

        <input
          type="text"
          placeholder="Indirizzo destinatario"
          value={transferAddress}
          onChange={(event) => setTransferAddress(event.target.value)}
        />

        <input
          type="number"
          min="1"
          placeholder="Token ID"
          value={transferTokenId}
          onChange={(event) => setTransferTokenId(event.target.value)}
        />

        <button onClick={transferNFT}>
          Trasferisci NFT
        </button>
      </section>

      <section className="card">
        <h2>Sezione aste NFT</h2>

        <p>
          Il progetto include un contratto separato per la gestione delle aste.
          Gli admin Demetra possono creare aste, gli utenti possono effettuare
          offerte e il vincitore può riscattare l’NFT al termine dell’asta.
        </p>

        <input
          type="number"
          min="1"
          placeholder="Token ID per asta"
          value={auctionTokenId}
          onChange={(event) => setAuctionTokenId(event.target.value)}
        />

        <input
          type="number"
          min="0"
          step="0.001"
          placeholder="Prezzo minimo asta in ETH"
          value={auctionPrice}
          onChange={(event) => setAuctionPrice(event.target.value)}
        />

        <input
          type="number"
          min="1"
          placeholder="Durata asta in secondi"
          value={auctionDuration}
          onChange={(event) => setAuctionDuration(event.target.value)}
        />

        <button onClick={showAuctionMessage}>
          Crea asta
        </button>
      </section>
    </div>
  );
}

export default App;