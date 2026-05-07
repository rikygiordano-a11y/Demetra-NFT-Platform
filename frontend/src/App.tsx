import { useState } from "react";
import { ethers } from "ethers";
import { NFT_CONTRACT_ADDRESS, nftAbi } from "./contracts";

type NFTItem = {
  tokenId: number;
  tokenURI: string;
  owner: string;
  price: string;
  forSale: boolean;
};

function App() {
  const [walletAddress, setWalletAddress] = useState("");
  const [contract, setContract] = useState<any>(null);
  const [nfts, setNfts] = useState<NFTItem[]>([]);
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
    if (!(window as any).ethereum) {
      alert("MetaMask non installato");
      return;
    }

    const provider = new ethers.BrowserProvider((window as any).ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    const nftContract = new ethers.Contract(
      NFT_CONTRACT_ADDRESS,
      nftAbi,
      signer
    );

    setWalletAddress(address);
    setContract(nftContract);
  }

  async function createNFT() {
    if (!contract) {
      alert("Connetti prima MetaMask");
      return;
    }

    try {
      const tx = await contract.createNFT(
        tokenURI,
        ethers.parseEther(nftPrice)
      );

      await tx.wait();

      alert("NFT creato con successo");
      setTokenURI("");
      setNftPrice("");
      loadNFTs();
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

    try {
      const nextTokenId = await contract.getNextTokenId();
      const items: NFTItem[] = [];

      for (let i = 1; i < Number(nextTokenId); i++) {
        try {
          const owner = await contract.ownerOf(i);
          const uri = await contract.tokenURI(i);
          const price = await contract.tokenPrices(i);
          const forSale = await contract.tokenForSale(i);

          items.push({
            tokenId: i,
            tokenURI: uri,
            owner,
            price: ethers.formatEther(price),
            forSale
          });
        } catch (error) {
          console.log("NFT non trovato:", i);
        }
      }

      setNfts(items);
    } catch (error) {
      console.error(error);
      alert("Errore durante il caricamento degli NFT");
    }
  }

  async function showDetails() {
    if (!contract) {
      alert("Connetti prima MetaMask");
      return;
    }

    try {
      const id = Number(detailTokenId);

      const owner = await contract.ownerOf(id);
      const uri = await contract.tokenURI(id);
      const price = await contract.tokenPrices(id);
      const forSale = await contract.tokenForSale(id);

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

    try {
      const price = await contract.tokenPrices(buyTokenId);

      const tx = await contract.buyNFT(buyTokenId, {
        value: price
      });

      await tx.wait();

      alert("NFT acquistato con successo");
      setBuyTokenId("");
      loadNFTs();
      loadHistory();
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

    try {
      const tx = await contract.transferNFT(
        transferAddress,
        transferTokenId
      );

      await tx.wait();

      alert("NFT trasferito con successo");
      setTransferAddress("");
      setTransferTokenId("");
      loadNFTs();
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
    alert(
      "Sezione aste predisposta. Il contratto DemetraAuction è stato sviluppato e testato con Hardhat. Per l'uso live serve inserire anche l'indirizzo del contratto Auction deployato su Sepolia."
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
          onChange={(e) => setTokenURI(e.target.value)}
        />

        <input
          type="text"
          placeholder="Prezzo NFT in ETH, esempio: 0.01"
          value={nftPrice}
          onChange={(e) => setNftPrice(e.target.value)}
        />

        <button onClick={createNFT}>Crea NFT</button>
      </section>

      <section className="card">
        <h2>NFT in vendita</h2>
        <p>
          Questa sezione mostra gli NFT creati sulla piattaforma e indica prezzo,
          proprietario e stato di vendita.
        </p>

        <button onClick={loadNFTs}>Carica NFT</button>

        <div className="grid">
          {nfts.map((nft) => (
            <div className="nft-card" key={nft.tokenId}>
              <h3>NFT #{nft.tokenId}</h3>
              <p><strong>URI:</strong> {nft.tokenURI}</p>
              <p><strong>Prezzo:</strong> {nft.price} ETH</p>
              <p><strong>In vendita:</strong> {nft.forSale ? "Sì" : "No"}</p>
              <p><strong>Owner:</strong> {nft.owner.slice(0, 8)}...</p>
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
          type="text"
          placeholder="Token ID"
          value={detailTokenId}
          onChange={(e) => setDetailTokenId(e.target.value)}
        />

        <button onClick={showDetails}>Mostra dettagli</button>

        {selectedNFT && (
          <div className="result-box">
            <h3>Dettagli NFT #{selectedNFT.tokenId}</h3>
            <p><strong>URI:</strong> {selectedNFT.tokenURI}</p>
            <p><strong>Prezzo:</strong> {selectedNFT.price} ETH</p>
            <p><strong>In vendita:</strong> {selectedNFT.forSale ? "Sì" : "No"}</p>
            <p><strong>Owner:</strong> {selectedNFT.owner}</p>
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
          type="text"
          placeholder="Token ID da acquistare"
          value={buyTokenId}
          onChange={(e) => setBuyTokenId(e.target.value)}
        />

        <button onClick={buyNFT}>Compra NFT</button>
      </section>

      <section className="card">
        <h2>Storico acquisti</h2>
        <p>
          Questa sezione mostra gli NFT acquistati dal wallet attualmente
          collegato.
        </p>

        <button onClick={loadHistory}>Carica storico</button>

        {history.length > 0 ? (
          <ul>
            {history.map((id) => (
              <li key={id}>NFT acquistato: #{id}</li>
            ))}
          </ul>
        ) : (
          <p>Nessun acquisto caricato.</p>
        )}
      </section>

      <section className="card">
        <h2>Trasferisci NFT</h2>
        <p>
          Il proprietario di un NFT può trasferirlo a un altro indirizzo Ethereum.
        </p>

        <input
          type="text"
          placeholder="Indirizzo destinatario"
          value={transferAddress}
          onChange={(e) => setTransferAddress(e.target.value)}
        />

        <input
          type="text"
          placeholder="Token ID"
          value={transferTokenId}
          onChange={(e) => setTransferTokenId(e.target.value)}
        />

        <button onClick={transferNFT}>Trasferisci NFT</button>
      </section>

      <section className="card">
        <h2>Sezione aste NFT</h2>
        <p>
          Il progetto include anche un contratto separato per la gestione delle
          aste. Gli admin Demetra possono creare aste, gli utenti possono fare
          offerte e il vincitore può riscattare l’NFT al termine dell’asta.
        </p>

        <input
          type="text"
          placeholder="Token ID per asta"
          value={auctionTokenId}
          onChange={(e) => setAuctionTokenId(e.target.value)}
        />

        <input
          type="text"
          placeholder="Prezzo minimo asta in ETH"
          value={auctionPrice}
          onChange={(e) => setAuctionPrice(e.target.value)}
        />

        <input
          type="text"
          placeholder="Durata asta in secondi"
          value={auctionDuration}
          onChange={(e) => setAuctionDuration(e.target.value)}
        />

        <button onClick={showAuctionMessage}>Crea asta</button>
      </section>
    </div>
  );
}

export default App;